import {
  GameContext,
  GameState,
  Level,
  Player,
  Monster,
  VoiceData,
  LightCircle,
  Position,
} from '@/types/game.types';
import { DEFAULT_GAME_CONFIG } from '@/constants/GameConfig';
import { VoiceProcessor } from './VoiceProcessor';
import { MonsterAI, monsterAI } from './MonsterAI';
import { CollisionDetection, collisionDetection } from './CollisionDetection';
import { FogOfWarSystem, fogOfWarSystem } from './FogOfWar';
import { RandomEventManager, randomEventManager } from './RandomEvents';
import { LevelGenerator, levelGenerator } from './LevelGenerator';

export class GameEngine {
  private context: GameContext;
  private voiceProcessor: VoiceProcessor;
  private collisionDetection: CollisionDetection;
  private fogOfWar: FogOfWarSystem;
  private randomEvents: RandomEventManager;
  private levelGen: LevelGenerator;
  private lastFrameTime: number = 0;
  private isRunning: boolean = false;
  private gameLoopInterval: any = null;

  constructor() {
    this.voiceProcessor = new VoiceProcessor();
    this.collisionDetection = new CollisionDetection();
    this.fogOfWar = fogOfWarSystem;
    this.randomEvents = randomEventManager;
    this.levelGen = levelGenerator;

    // Initialize context
    this.context = {
      state: 'MENU',
      currentLevel: null,
      player: {
        position: { x: 0, y: 0 },
        speed: DEFAULT_GAME_CONFIG.playerSpeed,
        radius: DEFAULT_GAME_CONFIG.playerRadius,
        isAlive: true,
        health: DEFAULT_GAME_CONFIG.playerHealth,
      },
      monsters: [],
      voiceData: {
        volume: 0,
        duration: 0,
        timestamp: 0,
        isActive: false,
      },
      lightCircles: [],
      fogMap: [],
      config: DEFAULT_GAME_CONFIG,
      settings: {
        soundVolume: 0.8,
        musicVolume: 0.6,
        hapticEnabled: true,
        voiceSensitivity: 1.0,
        tutorialEnabled: true,
      },
      stats: {
        gamesPlayed: 0,
        totalTime: 0,
        monstersAvoided: 0,
        levelsCompleted: 0,
        totalStars: 0,
      },
      isPaused: false,
      gameTime: 0,
      score: 0,
    };
  }

  async initialize() {
    await this.voiceProcessor.startRecording((volume) => {
      this.context.voiceData.volume = volume;
    });
  }

  startGame(levelId: number) {
    const level = this.levelGen.getLevel(levelId);
    if (!level) {
      console.error(`Level ${levelId} not found`);
      return;
    }

    this.context.currentLevel = level;
    this.context.player.position = { ...level.startPosition };
    this.context.player.isAlive = true;
    this.context.player.health = DEFAULT_GAME_CONFIG.playerHealth;
    this.context.monsters = level.monsters.map(m => ({ ...m }));
    this.context.lightCircles = [];
    this.context.gameTime = 0;
    this.context.score = 0;
    this.context.state = 'PLAYING';
    this.context.isPaused = false;

    // Initialize fog of war
    this.fogOfWar.initialize(level.size);

    // Generate levels if not already done
    if (this.levelGen.getAllLevels().length === 0) {
      this.levelGen.generateLevels(10);
    }

    this.isRunning = true;
    this.startGameLoop();
  }

  pauseGame() {
    this.context.isPaused = true;
    this.context.state = 'PAUSED';
  }

  resumeGame() {
    this.context.isPaused = false;
    this.context.state = 'PLAYING';
  }

  endGame(victory: boolean) {
    this.isRunning = false;
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval);
      this.gameLoopInterval = null;
    }

    if (victory) {
      this.context.state = 'VICTORY';
      this.context.stats.levelsCompleted++;
    } else {
      this.context.state = 'GAME_OVER';
    }
  }

  private startGameLoop() {
    const frameRate = this.context.config.frameRate;
    const frameTime = 1000 / frameRate;

    this.gameLoopInterval = setInterval(() => {
      if (!this.isRunning || this.context.isPaused) return;

      const now = Date.now();
      const deltaTime = this.lastFrameTime ? (now - this.lastFrameTime) / 1000 : 0;
      this.lastFrameTime = now;

      this.update(deltaTime);
    }, frameTime);
  }

  private update(deltaTime: number) {
    if (!this.context.currentLevel) return;

    // Update game time
    this.context.gameTime += deltaTime;

    // Update voice data
    this.context.voiceData = this.voiceProcessor.getVoiceData();

    // Create light circle if player is speaking
    if (this.context.voiceData.isActive && this.context.voiceData.volume > 20) {
      const lightCircle = this.voiceProcessor.createLightCircle(
        this.context.player.position,
        this.context.voiceData.volume
      );
      this.context.lightCircles.push(lightCircle);
    }

    // Remove expired light circles
    const now = Date.now();
    this.context.lightCircles = this.context.lightCircles.filter(
      (circle) => now - circle.startTime < circle.duration * 1000
    );

    // Update fog of war
    this.fogOfWar.revealArea(this.context.lightCircles);

    // Update monsters
    this.updateMonsters(deltaTime);

    // Check collisions
    this.checkCollisions();

    // Trigger random events
    const randomEvent = this.randomEvents.triggerRandomEvent(
      this.context.gameTime,
      this.context.player.position,
      this.context.monsters,
      this.context.currentLevel.size
    );

    if (randomEvent) {
      this.handleRandomEvent(randomEvent);
    }

    // Update random events
    this.randomEvents.updateEvents(deltaTime);

    // Check win condition
    if (
      this.collisionDetection.checkPlayerExitCollision(
        this.context.player.position,
        this.context.player.radius,
        this.context.currentLevel.exitPosition
      )
    ) {
      this.endGame(true);
    }

    // Check lose condition
    if (!this.context.player.isAlive) {
      this.endGame(false);
    }
  }

  private updateMonsters(deltaTime: number) {
    for (const monster of this.context.monsters) {
      const decision = monsterAI.makeDecision(
        monster,
        this.context.player.position,
        this.context.voiceData,
        deltaTime
      );

      const updatedMonster = monsterAI.updateMonster(monster, decision, deltaTime);
      Object.assign(monster, updatedMonster);

      // Check if monster can attack
      if (monsterAI.checkAttack(monster, this.context.player.position)) {
        this.context.player.isAlive = false;
      }
    }
  }

  private checkCollisions() {
    if (!this.context.currentLevel) return;

    // Check obstacle collisions
    const obstacleCollision = this.collisionDetection.checkPlayerObstacleCollision(
      this.context.player.position,
      this.context.player.radius,
      this.context.currentLevel.obstacles
    );

    if (obstacleCollision.collided) {
      // Handle obstacle collision - push player back
      // This is simplified; in a real game, you'd use sliding collision
    }

    // Check monster collisions
    const monsterCollision = this.collisionDetection.checkPlayerMonsterCollision(
      this.context.player.position,
      this.context.player.radius,
      this.context.monsters
    );

    if (monsterCollision.collided) {
      this.context.player.isAlive = false;
    }
  }

  private handleRandomEvent(event: any) {
    // This will be expanded based on event type
    console.log('Random event triggered:', event.type, event.description);
  }

  movePlayer(direction: Position, deltaTime: number) {
    if (!this.context.currentLevel) return;

    const newPosition: Position = {
      x: this.context.player.position.x + direction.x * this.context.player.speed * deltaTime,
      y: this.context.player.position.y + direction.y * this.context.player.speed * deltaTime,
    };

    // Get valid position (handles collision)
    const validPosition = this.collisionDetection.getValidPosition(
      newPosition,
      this.context.player.position,
      this.context.player.radius,
      this.context.currentLevel.obstacles,
      this.context.currentLevel.size
    );

    this.context.player.position = validPosition;
  }

  getContext(): GameContext {
    return this.context;
  }

  cleanup() {
    this.isRunning = false;
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval);
      this.gameLoopInterval = null;
    }
    this.voiceProcessor.cleanup();
    this.randomEvents.reset();
  }
}

export const gameEngine = new GameEngine();

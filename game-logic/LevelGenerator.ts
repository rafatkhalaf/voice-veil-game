import { Level, Position, Obstacle, Monster, PowerUp, Size } from '@/types/game.types';
import { DIFFICULTY_MULTIPLIERS } from '@/constants/GameConfig';
import { monsterAI } from './MonsterAI';

export class LevelGenerator {
  private levels: Level[] = [];

  generateLevels(count: number = 10): Level[] {
    this.levels = [];
    
    for (let i = 1; i <= count; i++) {
      this.levels.push(this.generateLevel(i));
    }
    
    return this.levels;
  }

  generateLevel(levelId: number): Level {
    const difficulty = DIFFICULTY_MULTIPLIERS[levelId as keyof typeof DIFFICULTY_MULTIPLIERS] || 
                      DIFFICULTY_MULTIPLIERS[10];
    
    // Level size increases with difficulty
    const baseSize = 30;
    const sizeIncrease = Math.floor((levelId - 1) / 2) * 5;
    const levelSize: Size = {
      width: baseSize + sizeIncrease,
      height: baseSize + sizeIncrease,
    };

    // Generate start and exit positions
    const startPosition: Position = { x: 2, y: 2 };
    const exitPosition: Position = {
      x: levelSize.width - 3,
      y: levelSize.height - 3,
    };

    // Generate obstacles
    const obstacles = this.generateObstacles(levelId, levelSize, startPosition, exitPosition);

    // Generate monsters
    const monsters = this.generateMonsters(difficulty, levelSize, startPosition, exitPosition);

    // Generate powerups
    const powerups = this.generatePowerups(levelId, levelSize, obstacles);

    return {
      id: levelId,
      name: `Level ${levelId}`,
      size: levelSize,
      startPosition,
      exitPosition,
      obstacles,
      monsters,
      powerups,
      difficulty: levelId,
      timeLimit: 300 + levelId * 30, // 5-8 minutes
      completed: false,
      stars: 0,
    };
  }

  private generateObstacles(
    levelId: number,
    levelSize: Size,
    startPos: Position,
    exitPos: Position
  ): Obstacle[] {
    const obstacles: Obstacle[] = [];
    const obstacleCount = 5 + levelId * 2;

    for (let i = 0; i < obstacleCount; i++) {
      let position: Position;
      let attempts = 0;
      const maxAttempts = 50;

      do {
        position = {
          x: Math.random() * (levelSize.width - 4) + 2,
          y: Math.random() * (levelSize.height - 4) + 2,
        };
        attempts++;
      } while (
        attempts < maxAttempts &&
        (this.tooCloseToPosition(position, startPos, 3) ||
         this.tooCloseToPosition(position, exitPos, 3))
      );

      if (attempts < maxAttempts) {
        obstacles.push({
          id: `obstacle_${i}`,
          position,
          size: {
            width: 1 + Math.random() * 2,
            height: 1 + Math.random() * 2,
          },
          type: this.randomObstacleType(),
        });
      }
    }

    return obstacles;
  }

  private generateMonsters(
    difficulty: { monsters: number; speed: number; hearingRange: number },
    levelSize: Size,
    startPos: Position,
    exitPos: Position
  ): Monster[] {
    const monsters: Monster[] = [];

    for (let i = 0; i < difficulty.monsters; i++) {
      let position: Position;
      let attempts = 0;
      const maxAttempts = 50;

      do {
        position = {
          x: Math.random() * (levelSize.width - 4) + 2,
          y: Math.random() * (levelSize.height - 4) + 2,
        };
        attempts++;
      } while (
        attempts < maxAttempts &&
        (this.tooCloseToPosition(position, startPos, 5) ||
         this.tooCloseToPosition(position, exitPos, 5))
      );

      if (attempts < maxAttempts) {
        // Create patrol path
        const patrolPath = monsterAI.createPatrolPath(position, 3, 4);

        monsters.push({
          id: `monster_${i}`,
          position,
          speed: difficulty.speed,
          state: 'idle',
          hearingRange: difficulty.hearingRange,
          detectionRadius: 2,
          patrolPath,
          currentPathIndex: 0,
        });
      }
    }

    return monsters;
  }

  private generatePowerups(
    levelId: number,
    levelSize: Size,
    obstacles: Obstacle[]
  ): PowerUp[] {
    const powerups: PowerUp[] = [];
    const powerupCount = Math.min(3, Math.floor(levelId / 2));

    for (let i = 0; i < powerupCount; i++) {
      let position: Position;
      let attempts = 0;
      const maxAttempts = 50;

      do {
        position = {
          x: Math.random() * (levelSize.width - 4) + 2,
          y: Math.random() * (levelSize.height - 4) + 2,
        };
        attempts++;
      } while (
        attempts < maxAttempts &&
        this.collidesWithObstacles(position, obstacles)
      );

      if (attempts < maxAttempts) {
        powerups.push({
          id: `powerup_${i}`,
          position,
          type: 'echo_crystal',
          collected: false,
        });
      }
    }

    return powerups;
  }

  private tooCloseToPosition(pos1: Position, pos2: Position, minDistance: number): boolean {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < minDistance;
  }

  private collidesWithObstacles(position: Position, obstacles: Obstacle[]): boolean {
    for (const obstacle of obstacles) {
      if (this.tooCloseToPosition(position, obstacle.position, 2)) {
        return true;
      }
    }
    return false;
  }

  private randomObstacleType(): 'wall' | 'rock' | 'pillar' {
    const types: ('wall' | 'rock' | 'pillar')[] = ['wall', 'rock', 'pillar'];
    return types[Math.floor(Math.random() * types.length)];
  }

  getLevel(levelId: number): Level | undefined {
    return this.levels.find(level => level.id === levelId);
  }

  getAllLevels(): Level[] {
    return this.levels;
  }
}

export const levelGenerator = new LevelGenerator();

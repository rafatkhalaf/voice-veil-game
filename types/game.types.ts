// Game Types for Voice Veil

export type GameState = 
  | 'MENU'
  | 'LEVEL_SELECT'
  | 'PLAYING'
  | 'PAUSED'
  | 'GAME_OVER'
  | 'VICTORY'
  | 'SETTINGS'
  | 'TUTORIAL';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface Player {
  position: Position;
  speed: number;
  radius: number;
  isAlive: boolean;
  health: number;
}

export interface Monster {
  id: string;
  position: Position;
  speed: number;
  state: 'idle' | 'hunting' | 'attacking';
  hearingRange: number;
  detectionRadius: number;
  patrolPath: Position[];
  currentPathIndex: number;
}

export interface VoiceData {
  volume: number;        // 0-100
  duration: number;      // milliseconds
  timestamp: number;
  isActive: boolean;
}

export interface LightCircle {
  position: Position;
  radius: number;        // 2m (whisper) to 15m (scream)
  duration: number;      // 3-10 seconds
  intensity: number;     // 0-1
  startTime: number;
}

export interface FogCell {
  x: number;
  y: number;
  visibility: number;    // 0 (dark) to 1 (visible)
  explored: boolean;
}

export interface Obstacle {
  id: string;
  position: Position;
  size: Size;
  type: 'wall' | 'rock' | 'pillar';
}

export interface PowerUp {
  id: string;
  position: Position;
  type: 'echo_crystal' | 'speed_boost' | 'stealth';
  collected: boolean;
}

export interface Level {
  id: number;
  name: string;
  size: Size;
  startPosition: Position;
  exitPosition: Position;
  obstacles: Obstacle[];
  monsters: Monster[];
  powerups: PowerUp[];
  difficulty: number;
  timeLimit?: number;
  completed: boolean;
  stars: number;
  bestTime?: number;
}

export interface GameConfig {
  // Voice settings
  voiceWhisperThreshold: number;
  voiceNormalThreshold: number;
  voiceLoudThreshold: number;
  voiceScreamThreshold: number;
  
  // Light radius settings
  lightRadiusWhisper: number;
  lightRadiusNormal: number;
  lightRadiusLoud: number;
  lightRadiusScream: number;
  
  // Light duration settings
  lightDurationMin: number;
  lightDurationMax: number;
  
  // Monster settings
  monsterIdleSpeed: number;
  monsterHuntingSpeed: number;
  monsterAttackSpeed: number;
  monsterHearingRange: number;
  monsterAttackRange: number;
  
  // Player settings
  playerSpeed: number;
  playerRadius: number;
  playerHealth: number;
  
  // Fog settings
  fogCellSize: number;
  fogFadeSpeed: number;
  
  // Game settings
  frameRate: number;
  gridSize: number;
}

export interface GameStats {
  gamesPlayed: number;
  totalTime: number;
  monstersAvoided: number;
  levelsCompleted: number;
  totalStars: number;
}

export interface Settings {
  soundVolume: number;
  musicVolume: number;
  hapticEnabled: boolean;
  voiceSensitivity: number;
  tutorialEnabled: boolean;
}

export interface SaveData {
  unlockedLevels: number[];
  levelProgress: {
    levelId: number;
    completed: boolean;
    stars: number;
    bestTime?: number;
  }[];
  settings: Settings;
  statistics: GameStats;
}

export interface GameContext {
  state: GameState;
  currentLevel: Level | null;
  player: Player;
  monsters: Monster[];
  voiceData: VoiceData;
  lightCircles: LightCircle[];
  fogMap: FogCell[][];
  config: GameConfig;
  settings: Settings;
  stats: GameStats;
  isPaused: boolean;
  gameTime: number;
  score: number;
}

export interface CollisionResult {
  collided: boolean;
  object?: Obstacle | Monster;
  type?: 'obstacle' | 'monster' | 'exit';
}

export interface AIDecision {
  action: 'patrol' | 'hunt' | 'attack';
  targetPosition?: Position;
  speed: number;
}

import { GameConfig } from '@/types/game.types';

export const DEFAULT_GAME_CONFIG: GameConfig = {
  // Voice settings (volume thresholds 0-100)
  voiceWhisperThreshold: 30,
  voiceNormalThreshold: 60,
  voiceLoudThreshold: 80,
  voiceScreamThreshold: 100,
  
  // Light radius settings (in meters/units)
  lightRadiusWhisper: 3,
  lightRadiusNormal: 8,
  lightRadiusLoud: 12,
  lightRadiusScream: 15,
  
  // Light duration settings (in seconds)
  lightDurationMin: 3,
  lightDurationMax: 10,
  
  // Monster settings
  monsterIdleSpeed: 0.5,
  monsterHuntingSpeed: 1.5,
  monsterAttackSpeed: 2.5,
  monsterHearingRange: 15,
  monsterAttackRange: 1.5,
  
  // Player settings
  playerSpeed: 2.0,
  playerRadius: 0.5,
  playerHealth: 100,
  
  // Fog settings
  fogCellSize: 1,
  fogFadeSpeed: 0.02,
  
  // Game settings
  frameRate: 60,
  gridSize: 50,
};

export const DIFFICULTY_MULTIPLIERS = {
  1: { monsters: 1, speed: 1.0, hearingRange: 10 },
  2: { monsters: 1, speed: 1.1, hearingRange: 11 },
  3: { monsters: 2, speed: 1.2, hearingRange: 12 },
  4: { monsters: 2, speed: 1.3, hearingRange: 13 },
  5: { monsters: 2, speed: 1.4, hearingRange: 14 },
  6: { monsters: 3, speed: 1.5, hearingRange: 15 },
  7: { monsters: 3, speed: 1.6, hearingRange: 16 },
  8: { monsters: 3, speed: 1.7, hearingRange: 17 },
  9: { monsters: 4, speed: 1.8, hearingRange: 18 },
  10: { monsters: 4, speed: 2.0, hearingRange: 20 },
};

export const COLORS = {
  // Game colors
  background: '#0a0a0a',
  fog: '#1a1a1a',
  player: '#00ff88',
  monster: '#ff3333',
  lightCircle: '#ffffff',
  exit: '#ffd700',
  
  // UI colors
  primary: '#4a90e2',
  textPrimary: '#ffffff',
  textSecondary: '#888888',
  
  // Status colors
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
};

export const SOUND_EFFECTS = {
  footsteps: require('@/assets/sounds/footsteps.mp3'),
  monsterGrowl: require('@/assets/sounds/monster_growl.mp3'),
  monsterAttack: require('@/assets/sounds/monster_attack.mp3'),
  voiceActivate: require('@/assets/sounds/voice_activate.mp3'),
  lightReveal: require('@/assets/sounds/light_reveal.mp3'),
  powerupCollect: require('@/assets/sounds/powerup_collect.mp3'),
  doorOpen: require('@/assets/sounds/door_open.mp3'),
  gameOver: require('@/assets/sounds/game_over.mp3'),
  victory: require('@/assets/sounds/victory.mp3'),
};

export const MUSIC_TRACKS = {
  menuTheme: require('@/assets/sounds/menu_theme.mp3'),
  ambientCave: require('@/assets/sounds/ambient_cave.mp3'),
  tensionHigh: require('@/assets/sounds/tension_high.mp3'),
};

import { Position, Monster } from '@/types/game.types';

export type RandomEventType = 
  | 'monster_spawn'
  | 'monster_despawn'
  | 'monster_speed_boost'
  | 'monster_hearing_boost'
  | 'darkness_wave'
  | 'sound_echo'
  | 'safe_zone'
  | 'exit_move'
  | 'monster_confusion'
  | 'player_speed_boost';

export interface RandomEvent {
  id: string;
  type: RandomEventType;
  timestamp: number;
  duration: number;
  description: string;
  affectedMonsters?: string[];
  data?: Record<string, any>;
}

export class RandomEventManager {
  private events: RandomEvent[] = [];
  private eventHistory: RandomEvent[] = [];
  private lastEventTime: number = 0;
  private minEventInterval: number = 30000; // 30 seconds minimum between events
  private eventProbability: number = 0.02; // 2% chance per frame
  private eventDurations = {
    monster_spawn: 0,
    monster_despawn: 0,
    monster_speed_boost: 15000,
    monster_hearing_boost: 15000,
    darkness_wave: 10000,
    sound_echo: 5000,
    safe_zone: 20000,
    exit_move: 10000,
    monster_confusion: 12000,
    player_speed_boost: 10000,
  };

  private eventDescriptions = {
    monster_spawn: 'وحش جديد يظهر من الظلام!',
    monster_despawn: 'أحد الوحوش يختفي في الظلام',
    monster_speed_boost: 'الوحوش أصبحت أسرع!',
    monster_hearing_boost: 'الوحوش تسمع بشكل أفضل!',
    darkness_wave: 'موجة ظلام تجتاح الكهف!',
    sound_echo: 'صدى غريب ينتشر في الكهف!',
    safe_zone: 'منطقة آمنة تظهر مؤقتاً!',
    exit_move: 'الخروج تحرك إلى مكان آخر!',
    monster_confusion: 'الوحوش ارتبكت وتتحرك عشوائياً!',
    player_speed_boost: 'شعور غريب يسرع حركتك!',
  };

  constructor(
    minInterval: number = 30000,
    probability: number = 0.02
  ) {
    this.minEventInterval = minInterval;
    this.eventProbability = probability;
  }

  shouldTriggerEvent(): boolean {
    const now = Date.now();
    
    // Check if enough time has passed since last event
    if (now - this.lastEventTime < this.minEventInterval) {
      return false;
    }

    // Random probability check
    return Math.random() < this.eventProbability;
  }

  triggerRandomEvent(
    gameTime: number,
    playerPosition: Position,
    monsters: Monster[],
    levelSize: { width: number; height: number }
  ): RandomEvent | null {
    if (!this.shouldTriggerEvent()) {
      return null;
    }

    const eventType = this.selectRandomEventType();
    const event = this.createEvent(eventType, gameTime, playerPosition, monsters, levelSize);

    this.events.push(event);
    this.eventHistory.push(event);
    this.lastEventTime = Date.now();

    return event;
  }

  private selectRandomEventType(): RandomEventType {
    const eventTypes: RandomEventType[] = [
      'monster_spawn',
      'monster_despawn',
      'monster_speed_boost',
      'monster_hearing_boost',
      'darkness_wave',
      'sound_echo',
      'safe_zone',
      'exit_move',
      'monster_confusion',
      'player_speed_boost',
    ];

    return eventTypes[Math.floor(Math.random() * eventTypes.length)];
  }

  private createEvent(
    type: RandomEventType,
    gameTime: number,
    playerPosition: Position,
    monsters: Monster[],
    levelSize: { width: number; height: number }
  ): RandomEvent {
    const duration = this.eventDurations[type];
    const description = this.eventDescriptions[type];
    const affectedMonsters: string[] = [];
    const data: Record<string, any> = {};

    // Prepare event-specific data
    switch (type) {
      case 'monster_spawn':
        data.spawnPosition = this.getRandomPosition(levelSize);
        data.spawnDistance = 10;
        break;

      case 'monster_despawn':
        if (monsters.length > 0) {
          const randomMonster = monsters[Math.floor(Math.random() * monsters.length)];
          affectedMonsters.push(randomMonster.id);
          data.despawnMonsterId = randomMonster.id;
        }
        break;

      case 'monster_speed_boost':
        affectedMonsters.push(...monsters.map(m => m.id));
        data.speedMultiplier = 1.5;
        break;

      case 'monster_hearing_boost':
        affectedMonsters.push(...monsters.map(m => m.id));
        data.hearingMultiplier = 1.3;
        break;

      case 'darkness_wave':
        data.waveCenter = playerPosition;
        data.waveRadius = 15;
        data.waveSpeed = 2;
        break;

      case 'sound_echo':
        data.echoPosition = this.getRandomPosition(levelSize);
        data.echoVolume = Math.random() * 50 + 30;
        data.echoCount = Math.floor(Math.random() * 3) + 2;
        break;

      case 'safe_zone':
        data.safeZoneCenter = this.getRandomPosition(levelSize);
        data.safeZoneRadius = 5;
        break;

      case 'exit_move':
        data.newExitPosition = this.getRandomPosition(levelSize);
        break;

      case 'monster_confusion':
        affectedMonsters.push(...monsters.map(m => m.id));
        data.confusionDuration = duration;
        break;

      case 'player_speed_boost':
        data.speedMultiplier = 1.3;
        break;
    }

    return {
      id: `event_${Date.now()}_${Math.random()}`,
      type,
      timestamp: gameTime,
      duration,
      description,
      affectedMonsters,
      data,
    };
  }

  private getRandomPosition(levelSize: { width: number; height: number }): Position {
    return {
      x: Math.random() * (levelSize.width - 4) + 2,
      y: Math.random() * (levelSize.height - 4) + 2,
    };
  }

  updateEvents(deltaTime: number) {
    const now = Date.now();

    // Remove expired events
    this.events = this.events.filter(event => {
      const elapsed = now - event.timestamp;
      return elapsed < event.duration;
    });
  }

  getActiveEvents(): RandomEvent[] {
    const now = Date.now();
    return this.events.filter(event => {
      const elapsed = now - event.timestamp;
      return elapsed < event.duration;
    });
  }

  getEventHistory(limit: number = 10): RandomEvent[] {
    return this.eventHistory.slice(-limit);
  }

  isEventActive(eventType: RandomEventType): boolean {
    return this.getActiveEvents().some(event => event.type === eventType);
  }

  getEventData(eventType: RandomEventType): Record<string, any> | null {
    const event = this.getActiveEvents().find(e => e.type === eventType);
    return event?.data || null;
  }

  clearEvents() {
    this.events = [];
  }

  reset() {
    this.events = [];
    this.eventHistory = [];
    this.lastEventTime = 0;
  }
}

export const randomEventManager = new RandomEventManager();

import { Monster, Position, AIDecision, VoiceData } from '@/types/game.types';
import { DEFAULT_GAME_CONFIG } from '@/constants/GameConfig';

export class MonsterAI {
  private config = DEFAULT_GAME_CONFIG;

  calculateDistance(pos1: Position, pos2: Position): number {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  normalizeVector(vector: Position): Position {
    const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
    if (length === 0) return { x: 0, y: 0 };
    return {
      x: vector.x / length,
      y: vector.y / length,
    };
  }

  makeDecision(
    monster: Monster,
    playerPosition: Position,
    voiceData: VoiceData,
    deltaTime: number
  ): AIDecision {
    const distanceToPlayer = this.calculateDistance(monster.position, playerPosition);
    
    // Check if player is making noise
    const isPlayerNoisy = voiceData.isActive && voiceData.volume > 20;
    const canHearPlayer = isPlayerNoisy && distanceToPlayer <= monster.hearingRange;
    
    // Attack if very close
    if (distanceToPlayer <= this.config.monsterAttackRange) {
      return {
        action: 'attack',
        targetPosition: playerPosition,
        speed: this.config.monsterAttackSpeed,
      };
    }
    
    // Hunt if can hear player
    if (canHearPlayer) {
      // Speed increases with volume
      const speedBonus = (voiceData.volume / 100) * 0.5;
      return {
        action: 'hunt',
        targetPosition: playerPosition,
        speed: this.config.monsterHuntingSpeed + speedBonus,
      };
    }
    
    // Otherwise patrol
    return {
      action: 'patrol',
      targetPosition: this.getNextPatrolPoint(monster),
      speed: this.config.monsterIdleSpeed,
    };
  }

  updateMonster(
    monster: Monster,
    decision: AIDecision,
    deltaTime: number
  ): Monster {
    if (!decision.targetPosition) return monster;

    // Calculate direction to target
    const direction = {
      x: decision.targetPosition.x - monster.position.x,
      y: decision.targetPosition.y - monster.position.y,
    };

    const normalized = this.normalizeVector(direction);
    
    // Update position
    const newPosition = {
      x: monster.position.x + normalized.x * decision.speed * deltaTime,
      y: monster.position.y + normalized.y * decision.speed * deltaTime,
    };

    // Update state
    let newState: 'idle' | 'hunting' | 'attacking' = 'idle';
    if (decision.action === 'hunt') newState = 'hunting';
    else if (decision.action === 'attack') newState = 'attacking';

    return {
      ...monster,
      position: newPosition,
      state: newState,
    };
  }

  private getNextPatrolPoint(monster: Monster): Position {
    // If no patrol path, return current position
    if (!monster.patrolPath || monster.patrolPath.length === 0) {
      return monster.position;
    }

    // Get current target
    const currentTarget = monster.patrolPath[monster.currentPathIndex];
    const distanceToTarget = this.calculateDistance(monster.position, currentTarget);

    // If close enough to current target, move to next
    if (distanceToTarget < 1) {
      const nextIndex = (monster.currentPathIndex + 1) % monster.patrolPath.length;
      monster.currentPathIndex = nextIndex;
      return monster.patrolPath[nextIndex];
    }

    return currentTarget;
  }

  createPatrolPath(centerPosition: Position, radius: number, points: number): Position[] {
    const path: Position[] = [];
    const angleStep = (Math.PI * 2) / points;

    for (let i = 0; i < points; i++) {
      const angle = angleStep * i;
      path.push({
        x: centerPosition.x + Math.cos(angle) * radius,
        y: centerPosition.y + Math.sin(angle) * radius,
      });
    }

    return path;
  }

  checkAttack(monster: Monster, playerPosition: Position): boolean {
    const distance = this.calculateDistance(monster.position, playerPosition);
    return distance <= this.config.monsterAttackRange && monster.state === 'attacking';
  }
}

export const monsterAI = new MonsterAI();

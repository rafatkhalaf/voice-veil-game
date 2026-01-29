import { Position, Size, Obstacle, Monster, CollisionResult } from '@/types/game.types';

export class CollisionDetection {
  checkCircleCollision(
    pos1: Position,
    radius1: number,
    pos2: Position,
    radius2: number
  ): boolean {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    return distance < (radius1 + radius2);
  }

  checkRectCollision(
    pos1: Position,
    size1: Size,
    pos2: Position,
    size2: Size
  ): boolean {
    return (
      pos1.x < pos2.x + size2.width &&
      pos1.x + size1.width > pos2.x &&
      pos1.y < pos2.y + size2.height &&
      pos1.y + size1.height > pos2.y
    );
  }

  checkCircleRectCollision(
    circlePos: Position,
    circleRadius: number,
    rectPos: Position,
    rectSize: Size
  ): boolean {
    // Find the closest point on the rectangle to the circle
    const closestX = Math.max(rectPos.x, Math.min(circlePos.x, rectPos.x + rectSize.width));
    const closestY = Math.max(rectPos.y, Math.min(circlePos.y, rectPos.y + rectSize.height));

    // Calculate distance from circle center to closest point
    const dx = circlePos.x - closestX;
    const dy = circlePos.y - closestY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    return distance < circleRadius;
  }

  checkPlayerObstacleCollision(
    playerPos: Position,
    playerRadius: number,
    obstacles: Obstacle[]
  ): CollisionResult {
    for (const obstacle of obstacles) {
      if (this.checkCircleRectCollision(playerPos, playerRadius, obstacle.position, obstacle.size)) {
        return {
          collided: true,
          object: obstacle,
          type: 'obstacle',
        };
      }
    }
    return { collided: false };
  }

  checkPlayerMonsterCollision(
    playerPos: Position,
    playerRadius: number,
    monsters: Monster[]
  ): CollisionResult {
    const monsterRadius = 0.5; // Default monster radius
    
    for (const monster of monsters) {
      if (this.checkCircleCollision(playerPos, playerRadius, monster.position, monsterRadius)) {
        return {
          collided: true,
          object: monster,
          type: 'monster',
        };
      }
    }
    return { collided: false };
  }

  checkPlayerExitCollision(
    playerPos: Position,
    playerRadius: number,
    exitPos: Position,
    exitRadius: number = 1.5
  ): boolean {
    return this.checkCircleCollision(playerPos, playerRadius, exitPos, exitRadius);
  }

  isPositionValid(
    position: Position,
    radius: number,
    obstacles: Obstacle[],
    levelSize: Size
  ): boolean {
    // Check if within level bounds
    if (
      position.x - radius < 0 ||
      position.x + radius > levelSize.width ||
      position.y - radius < 0 ||
      position.y + radius > levelSize.height
    ) {
      return false;
    }

    // Check if colliding with obstacles
    const collision = this.checkPlayerObstacleCollision(position, radius, obstacles);
    return !collision.collided;
  }

  getValidPosition(
    targetPosition: Position,
    currentPosition: Position,
    radius: number,
    obstacles: Obstacle[],
    levelSize: Size
  ): Position {
    // Try target position first
    if (this.isPositionValid(targetPosition, radius, obstacles, levelSize)) {
      return targetPosition;
    }

    // Try sliding along X axis
    const slideX: Position = { x: targetPosition.x, y: currentPosition.y };
    if (this.isPositionValid(slideX, radius, obstacles, levelSize)) {
      return slideX;
    }

    // Try sliding along Y axis
    const slideY: Position = { x: currentPosition.x, y: targetPosition.y };
    if (this.isPositionValid(slideY, radius, obstacles, levelSize)) {
      return slideY;
    }

    // Stay at current position
    return currentPosition;
  }

  calculateDistance(pos1: Position, pos2: Position): number {
    const dx = pos2.x - pos1.x;
    const dy = pos2.y - pos1.y;
    return Math.sqrt(dx * dx + dy * dy);
  }
}

export const collisionDetection = new CollisionDetection();

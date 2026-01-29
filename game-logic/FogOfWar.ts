import { FogCell, LightCircle, Position, Size } from '@/types/game.types';
import { DEFAULT_GAME_CONFIG } from '@/constants/GameConfig';

export class FogOfWarSystem {
  private fogMap: FogCell[][] = [];
  private cellSize: number = DEFAULT_GAME_CONFIG.fogCellSize;
  private fadeSpeed: number = DEFAULT_GAME_CONFIG.fogFadeSpeed;
  private gridWidth: number = 0;
  private gridHeight: number = 0;

  initialize(levelSize: Size, cellSize: number = 1) {
    this.cellSize = cellSize;
    this.gridWidth = Math.ceil(levelSize.width / cellSize);
    this.gridHeight = Math.ceil(levelSize.height / cellSize);

    // Initialize fog map - all cells start as dark
    this.fogMap = [];
    for (let y = 0; y < this.gridHeight; y++) {
      this.fogMap[y] = [];
      for (let x = 0; x < this.gridWidth; x++) {
        this.fogMap[y][x] = {
          x,
          y,
          visibility: 0,
          explored: false,
        };
      }
    }
  }

  revealArea(lightCircles: LightCircle[]) {
    // Reset visibility for this frame
    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        // Fade visibility gradually
        if (this.fogMap[y][x].visibility > 0) {
          this.fogMap[y][x].visibility = Math.max(
            0,
            this.fogMap[y][x].visibility - this.fadeSpeed
          );
        }
      }
    }

    // Apply light circles
    for (const lightCircle of lightCircles) {
      this.revealCircle(lightCircle);
    }
  }

  private revealCircle(lightCircle: LightCircle) {
    const centerX = Math.floor(lightCircle.position.x / this.cellSize);
    const centerY = Math.floor(lightCircle.position.y / this.cellSize);
    const radiusInCells = Math.ceil(lightCircle.radius / this.cellSize);

    for (let y = Math.max(0, centerY - radiusInCells); 
         y < Math.min(this.gridHeight, centerY + radiusInCells + 1); 
         y++) {
      for (let x = Math.max(0, centerX - radiusInCells); 
           x < Math.min(this.gridWidth, centerX + radiusInCells + 1); 
           x++) {
        const dx = x - centerX;
        const dy = y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= radiusInCells) {
          // Calculate visibility based on distance (closer = brighter)
          const visibility = lightCircle.intensity * (1 - distance / radiusInCells);
          this.fogMap[y][x].visibility = Math.max(
            this.fogMap[y][x].visibility,
            visibility
          );
          this.fogMap[y][x].explored = true;
        }
      }
    }
  }

  getVisibility(position: Position): number {
    const x = Math.floor(position.x / this.cellSize);
    const y = Math.floor(position.y / this.cellSize);

    if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) {
      return 0;
    }

    return this.fogMap[y][x].visibility;
  }

  isVisible(position: Position, minVisibility: number = 0.1): boolean {
    return this.getVisibility(position) >= minVisibility;
  }

  isExplored(position: Position): boolean {
    const x = Math.floor(position.x / this.cellSize);
    const y = Math.floor(position.y / this.cellSize);

    if (x < 0 || x >= this.gridWidth || y < 0 || y >= this.gridHeight) {
      return false;
    }

    return this.fogMap[y][x].explored;
  }

  getFogMap(): FogCell[][] {
    return this.fogMap;
  }

  getVisibleCells(): FogCell[] {
    const visibleCells: FogCell[] = [];

    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        if (this.fogMap[y][x].visibility > 0) {
          visibleCells.push(this.fogMap[y][x]);
        }
      }
    }

    return visibleCells;
  }

  getExploredCells(): FogCell[] {
    const exploredCells: FogCell[] = [];

    for (let y = 0; y < this.gridHeight; y++) {
      for (let x = 0; x < this.gridWidth; x++) {
        if (this.fogMap[y][x].explored) {
          exploredCells.push(this.fogMap[y][x]);
        }
      }
    }

    return exploredCells;
  }

  getExplorationPercentage(): number {
    const totalCells = this.gridWidth * this.gridHeight;
    const exploredCells = this.getExploredCells().length;
    return (exploredCells / totalCells) * 100;
  }

  reset() {
    this.initialize({ width: this.gridWidth * this.cellSize, height: this.gridHeight * this.cellSize });
  }

  // Utility method to get grid dimensions
  getGridDimensions() {
    return {
      width: this.gridWidth,
      height: this.gridHeight,
      cellSize: this.cellSize,
    };
  }
}

export const fogOfWarSystem = new FogOfWarSystem();

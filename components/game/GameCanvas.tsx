import React, { useEffect, useRef, useState } from 'react';
import { View, Canvas, StyleSheet } from 'react-native';
import { GameContext } from '@/types/game.types';
import { COLORS } from '@/constants/GameConfig';

interface GameCanvasProps {
  gameContext: GameContext;
  width: number;
  height: number;
}

export function GameCanvas({ gameContext, width, height }: GameCanvasProps) {
  const canvasRef = useRef<any>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    // Clear canvas with dark background
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, width, height);

    if (!gameContext.currentLevel) return;

    // Calculate scale
    const scaleX = width / gameContext.currentLevel.size.width;
    const scaleY = height / gameContext.currentLevel.size.height;
    const scale = Math.min(scaleX, scaleY);

    // Draw fog of war (dark areas)
    ctx.fillStyle = COLORS.fog;
    ctx.fillRect(0, 0, width, height);

    // Draw visible cells from fog of war
    const visibleCells = gameContext.fogOfWar.getVisibleCells();
    for (const cell of visibleCells) {
      const alpha = Math.min(cell.visibility, 1);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.3})`;
      ctx.fillRect(
        cell.x * gameContext.config.fogCellSize * scale,
        cell.y * gameContext.config.fogCellSize * scale,
        gameContext.config.fogCellSize * scale,
        gameContext.config.fogCellSize * scale
      );
    }

    // Draw obstacles
    ctx.fillStyle = '#666666';
    for (const obstacle of gameContext.currentLevel.obstacles) {
      ctx.fillRect(
        obstacle.position.x * scale,
        obstacle.position.y * scale,
        obstacle.size.width * scale,
        obstacle.size.height * scale
      );
    }

    // Draw light circles
    for (const lightCircle of gameContext.lightCircles) {
      const gradient = ctx.createRadialGradient(
        lightCircle.position.x * scale,
        lightCircle.position.y * scale,
        0,
        lightCircle.position.x * scale,
        lightCircle.position.y * scale,
        lightCircle.radius * scale
      );
      gradient.addColorStop(0, `rgba(255, 255, 255, ${lightCircle.intensity})`);
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    }

    // Draw exit
    ctx.fillStyle = COLORS.exit;
    ctx.beginPath();
    ctx.arc(
      gameContext.currentLevel.exitPosition.x * scale,
      gameContext.currentLevel.exitPosition.y * scale,
      1.5 * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Draw player
    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.arc(
      gameContext.player.position.x * scale,
      gameContext.player.position.y * scale,
      gameContext.player.radius * scale,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Add glow effect for player
    ctx.strokeStyle = `rgba(0, 255, 136, 0.5)`;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Draw monsters
    ctx.fillStyle = COLORS.monster;
    for (const monster of gameContext.monsters) {
      ctx.beginPath();
      ctx.arc(
        monster.position.x * scale,
        monster.position.y * scale,
        0.5 * scale,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Add glow effect for monsters
      ctx.strokeStyle = `rgba(255, 51, 51, 0.5)`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw powerups
    ctx.fillStyle = '#FFD700';
    for (const powerup of gameContext.currentLevel.powerups) {
      if (!powerup.collected) {
        ctx.beginPath();
        ctx.arc(
          powerup.position.x * scale,
          powerup.position.y * scale,
          0.3 * scale,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
  }, [gameContext, width, height]);

  return (
    <View style={[styles.container, { width, height }]}>
      <Canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
});

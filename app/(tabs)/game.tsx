import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, Dimensions, Text, Pressable } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { GameCanvas } from '@/components/game/GameCanvas';
import { Joystick } from '@/components/game/Joystick';
import { VoiceButton } from '@/components/game/VoiceButton';
import { gameEngine } from '@/game-logic/GameEngine';
import { GameContext, Position } from '@/types/game.types';
import { COLORS } from '@/constants/GameConfig';

export default function GameScreen() {
  const [gameContext, setGameContext] = useState<GameContext | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;

  // Initialize game
  useEffect(() => {
    const initGame = async () => {
      await gameEngine.initialize();
      setGameContext(gameEngine.getContext());
    };

    initGame();

    return () => {
      gameEngine.cleanup();
    };
  }, []);

  // Start game
  const handleStartGame = useCallback(() => {
    gameEngine.startGame(1); // Start with level 1
    setGameStarted(true);
  }, []);

  // Handle pause
  const handlePause = useCallback(() => {
    gameEngine.pauseGame();
  }, []);

  // Handle resume
  const handleResume = useCallback(() => {
    gameEngine.resumeGame();
  }, []);

  // Handle player movement
  const handleMove = useCallback((direction: Position) => {
    if (gameContext && gameStarted) {
      gameEngine.movePlayer(direction, 0.016); // ~60 FPS
    }
  }, [gameContext, gameStarted]);

  // Handle voice recording toggle
  const handleToggleRecording = useCallback(() => {
    setIsRecording(!isRecording);
  }, [isRecording]);

  // Update game context periodically
  useEffect(() => {
    if (!gameStarted) return;

    const interval = setInterval(() => {
      setGameContext(gameEngine.getContext());
    }, 16); // ~60 FPS

    return () => clearInterval(interval);
  }, [gameStarted]);

  if (!gameContext) {
    return (
      <ScreenContainer className="flex-1 justify-center items-center bg-background">
        <Text className="text-foreground text-lg">جاري تحميل اللعبة...</Text>
      </ScreenContainer>
    );
  }

  if (!gameStarted) {
    return (
      <ScreenContainer className="flex-1 justify-center items-center bg-background">
        <View style={styles.menuContainer}>
          <Text style={styles.title}>صوت الظلام</Text>
          <Text style={styles.subtitle}>Voice Veil</Text>
          
          <Pressable
            style={[styles.button, styles.playButton]}
            onPress={handleStartGame}
          >
            <Text style={styles.buttonText}>ابدأ اللعبة</Text>
          </Pressable>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.stats}>
            <Text style={styles.statText}>
              ⏱️ {Math.floor(gameContext.gameTime)}s
            </Text>
            <Text style={styles.statText}>
              ❤️ {gameContext.player.health}
            </Text>
          </View>
          <Pressable
            style={styles.pauseButton}
            onPress={gameContext.isPaused ? handleResume : handlePause}
          >
            <Text style={styles.pauseButtonText}>
              {gameContext.isPaused ? '▶️' : '⏸️'}
            </Text>
          </Pressable>
        </View>

        {/* Game Canvas */}
        <View style={styles.canvasContainer}>
          {gameContext.currentLevel && (
            <GameCanvas
              gameContext={gameContext}
              width={screenWidth - 32}
              height={screenHeight - 300}
            />
          )}
        </View>

        {/* Controls */}
        <View style={styles.controlsContainer}>
          <Joystick
            onMove={handleMove}
            size={80}
          />
          
          <VoiceButton
            onVolumeChange={() => {}}
            isRecording={isRecording}
            onToggleRecording={handleToggleRecording}
          />
        </View>

        {/* Game Over / Victory */}
        {(gameContext.state === 'GAME_OVER' || gameContext.state === 'VICTORY') && (
          <View style={styles.gameOverOverlay}>
            <Text style={styles.gameOverText}>
              {gameContext.state === 'VICTORY' ? '🎉 نجحت!' : '💀 انتهيت'}
            </Text>
            <Pressable
              style={[styles.button, styles.retryButton]}
              onPress={handleStartGame}
            >
              <Text style={styles.buttonText}>
                {gameContext.state === 'VICTORY' ? 'المستوى التالي' : 'إعادة محاولة'}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  statText: {
    color: COLORS.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.8,
  },
  pauseButtonText: {
    fontSize: 20,
  },
  canvasContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    width: '100%',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 32,
  },
  menuContainer: {
    alignItems: 'center',
    gap: 32,
  },
  title: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 24,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  button: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 200,
  },
  playButton: {
    backgroundColor: COLORS.primary,
  },
  retryButton: {
    backgroundColor: COLORS.success,
  },
  buttonText: {
    color: COLORS.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  gameOverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  gameOverText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
});

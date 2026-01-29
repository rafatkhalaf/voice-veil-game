import React, { useState } from 'react';
import { Pressable, View, Text, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { COLORS } from '@/constants/GameConfig';

interface VoiceButtonProps {
  onVolumeChange: (volume: number) => void;
  isRecording: boolean;
  onToggleRecording: () => void;
}

export function VoiceButton({
  onVolumeChange,
  isRecording,
  onToggleRecording,
}: VoiceButtonProps) {
  const [volume, setVolume] = useState(0);
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onToggleRecording();
    Animated.spring(scaleAnim, {
      toValue: 0.9,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleRecording();
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.button,
          {
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Pressable
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.pressable,
            isRecording && styles.recording,
          ]}
        >
          <Text style={styles.icon}>🎤</Text>
        </Pressable>
      </Animated.View>

      {/* Volume indicator */}
      {isRecording && (
        <View style={styles.volumeIndicator}>
          <View
            style={[
              styles.volumeBar,
              {
                width: `${Math.min(volume, 100)}%`,
              },
            ]}
          />
        </View>
      )}

      {/* Recording indicator text */}
      {isRecording && (
        <Text style={styles.recordingText}>جاري التسجيل...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressable: {
    width: '100%',
    height: '100%',
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.8,
  },
  recording: {
    backgroundColor: COLORS.error,
    opacity: 1,
  },
  icon: {
    fontSize: 32,
  },
  volumeIndicator: {
    width: 100,
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  volumeBar: {
    height: '100%',
    backgroundColor: COLORS.success,
    borderRadius: 4,
  },
  recordingText: {
    color: COLORS.error,
    fontSize: 12,
    fontWeight: '600',
  },
});

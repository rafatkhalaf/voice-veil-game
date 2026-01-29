import React, { useState, useRef } from 'react';
import { View, PanResponder, StyleSheet, Dimensions } from 'react-native';
import { Position } from '@/types/game.types';
import { COLORS } from '@/constants/GameConfig';

interface JoystickProps {
  onMove: (direction: Position) => void;
  size?: number;
}

export function Joystick({ onMove, size = 100 }: JoystickProps) {
  const [joystickPos, setJoystickPos] = useState<Position>({ x: 0, y: 0 });
  const joystickRef = useRef<View>(null);
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, { dx, dy }) => {
        // Limit movement to joystick radius
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDistance = size / 2 - 15;

        if (distance > maxDistance) {
          const angle = Math.atan2(dy, dx);
          const limitedDx = Math.cos(angle) * maxDistance;
          const limitedDy = Math.sin(angle) * maxDistance;
          setJoystickPos({ x: limitedDx, y: limitedDy });
          onMove({
            x: Math.cos(angle),
            y: Math.sin(angle),
          });
        } else {
          setJoystickPos({ x: dx, y: dy });
          if (distance > 5) {
            const normalizedX = dx / maxDistance;
            const normalizedY = dy / maxDistance;
            onMove({ x: normalizedX, y: normalizedY });
          }
        }
      },
      onPanResponderRelease: () => {
        setJoystickPos({ x: 0, y: 0 });
        onMove({ x: 0, y: 0 });
      },
    })
  ).current;

  return (
    <View
      ref={joystickRef}
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
      {...panResponder.panHandlers}
    >
      {/* Outer ring */}
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      />

      {/* Inner knob */}
      <View
        style={[
          styles.knob,
          {
            width: 30,
            height: 30,
            borderRadius: 15,
            transform: [
              { translateX: joystickPos.x },
              { translateY: joystickPos.y },
            ],
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
  },
  ring: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: COLORS.primary,
    opacity: 0.6,
  },
  knob: {
    backgroundColor: COLORS.primary,
    opacity: 0.8,
  },
});

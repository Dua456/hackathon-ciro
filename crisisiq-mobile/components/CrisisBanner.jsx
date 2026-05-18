import React, { useEffect, useRef } from 'react';
import { StyleSheet, Animated, Pressable } from 'react-native';
import { Surface, Text } from 'react-native-paper';
import { ShieldAlert } from 'lucide-react-native';
import { COLORS } from '../constants/theme';

export default function CrisisBanner({ message, isVisible, onPress }) {
  const pulseAnim = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.9,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.2,
          duration: 1000,
          useNativeDriver: true,
        })
      ])
    ).start();
  }, [pulseAnim]);

  if (!isVisible) return null;

  return (
    <Pressable onPress={onPress}>
      <Surface style={styles.banner} elevation={2}>
        <Animated.View style={[styles.pulseContainer, { opacity: pulseAnim }]}>
          <ShieldAlert size={20} color={COLORS.critical} />
        </Animated.View>
        
        <Text variant="labelMedium" style={styles.text}>
          🚨 ALARM FLASH: {message}
        </Text>
      </Surface>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: 'rgba(255, 51, 51, 0.12)',
    borderBottomWidth: 1.5,
    borderBottomColor: COLORS.critical,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pulseContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: COLORS.critical,
    fontFamily: 'monospace',
    fontWeight: 'bold',
    flex: 1,
  }
});

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Props {
  connectionState: string;
  deviceName?: string;
  onPress: () => void;
}

export function ConnectionPill({ connectionState, deviceName, onPress }: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const label =
    connectionState === 'connected' && deviceName
      ? `Connected to ${deviceName}`
      : connectionState === 'connecting'
      ? 'Connecting…'
      : 'No receiver connected';

  const dotColor =
    connectionState === 'connected' ? '#4CAF50' : connectionState === 'connecting' ? '#FF9800' : '#9E9E9E';

  return (
    <Pressable
      style={[styles.pill, { backgroundColor: isDark ? '#1e2124' : '#f0f0f0' }]}
      onPress={onPress}
    >
      <View style={[styles.dot, { backgroundColor: dotColor }]} />
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { fontSize: 13 },
});

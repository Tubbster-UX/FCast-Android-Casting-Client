import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Props {
  url: string;
  onCast: () => void;
  onDismiss: () => void;
}

export function SharedUrlCard({ url, onCast, onDismiss }: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  return (
    <View style={[styles.card, { backgroundColor: isDark ? '#1e2124' : '#e8f4fd' }]}>
      <Text style={[styles.label, { color: colors.icon }]}>Shared URL</Text>
      <Text style={[styles.url, { color: colors.text }]} numberOfLines={2}>
        {url}
      </Text>
      <View style={styles.actions}>
        <Pressable style={[styles.btn, { backgroundColor: colors.tint }]} onPress={onCast}>
          <Text style={styles.btnText}>Cast This</Text>
        </Pressable>
        <Pressable style={[styles.btnOutline, { borderColor: colors.icon }]} onPress={onDismiss}>
          <Text style={[styles.btnOutlineText, { color: colors.icon }]}>Dismiss</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 12, padding: 16, gap: 8 },
  label: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  url: { fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  btn: {
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnOutline: {
    height: 44,
    borderRadius: 8,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  btnOutlineText: { fontSize: 15, fontWeight: '600' },
});

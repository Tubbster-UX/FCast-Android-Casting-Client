import type { DeviceInfo } from 'fcast-sdk';
import { Cast, FastForward, Pause, Play, Rewind, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { formatTime } from '@/utils/format-time';

interface Playback {
  state: string | null;
  time: number;
  duration: number;
}

interface Props {
  connectedDevice: DeviceInfo | null | undefined;
  playback: Playback;
  onSeek: (delta: number) => void;
  onPlayPause: () => void;
  onStop: () => void;
  onNavigateToReceivers: () => void;
}

export function MiniCastBar({
  connectedDevice,
  playback,
  onSeek,
  onPlayPause,
  onStop,
  onNavigateToReceivers,
}: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const progress = playback.duration > 0 ? playback.time / playback.duration : 0;

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: isDark ? '#1e2124' : '#fff', borderTopColor: isDark ? '#2a2a2a' : '#e8e8e8' },
      ]}
    >
      <View style={styles.left}>
        <View style={styles.dot} />
        <View style={styles.info}>
          <Text style={[styles.deviceName, { color: colors.text }]} numberOfLines={1}>
            {connectedDevice?.name ?? 'Receiver'}
          </Text>
          {playback.duration > 0 && (
            <View style={styles.progressRow}>
              <Text style={[styles.time, { color: colors.icon }]}>
                {formatTime(playback.time)} / {formatTime(playback.duration)}
              </Text>
              <View style={[styles.track, { backgroundColor: isDark ? '#3a3a3a' : '#e0e0e0' }]}>
                <View
                  style={[styles.fill, { backgroundColor: colors.tint, width: `${Math.min(progress * 100, 100)}%` as any }]}
                />
              </View>
            </View>
          )}
        </View>
      </View>

      <View style={styles.controls}>
        <Pressable onPress={() => onSeek(-10)} hitSlop={8} style={styles.btn}>
          <Rewind size={16} color={colors.icon} />
        </Pressable>
        <Pressable style={[styles.playBtn, { backgroundColor: colors.tint }]} onPress={onPlayPause}>
          {playback.state === 'PLAYING'
            ? <Pause size={14} color="#fff" />
            : <Play size={14} color="#fff" />}
        </Pressable>
        <Pressable onPress={() => onSeek(10)} hitSlop={8} style={styles.btn}>
          <FastForward size={16} color={colors.icon} />
        </Pressable>
        <Pressable onPress={onStop} hitSlop={8} style={styles.btn}>
          <X size={16} color={colors.icon} />
        </Pressable>
        <Pressable onPress={onNavigateToReceivers} hitSlop={8} style={styles.btn}>
          <Cast size={16} color={colors.tint} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 12,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4caf50', flexShrink: 0 },
  info: { flex: 1 },
  deviceName: { fontSize: 13, fontWeight: '600' },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  time: { fontSize: 11, fontVariant: ['tabular-nums'] },
  track: { flex: 1, height: 3, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  btn: { width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  playBtn: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
});

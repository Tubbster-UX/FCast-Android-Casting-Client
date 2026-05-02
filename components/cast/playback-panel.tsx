import type { DeviceInfo } from 'fcast-sdk';
import { FastForward, Pause, Play, Rewind } from 'lucide-react-native';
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
  playback: Playback;
  connectedDevice: DeviceInfo | null | undefined;
  onSeek: (delta: number) => void;
  onPlayPause: () => void;
}

export function PlaybackPanel({ playback, connectedDevice, onSeek, onPlayPause }: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const cardBg = isDark ? '#1e2124' : '#fff';
  const progress = playback.duration > 0 ? playback.time / playback.duration : 0;

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: cardBg, borderTopColor: isDark ? '#2a2a2a' : '#e8e8e8' },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.deviceRow}>
          <View style={styles.connectedDot} />
          <Text style={[styles.deviceName, { color: colors.text }]} numberOfLines={1}>
            {connectedDevice?.name ?? 'Receiver'}
          </Text>
        </View>
        {playback.state ? (
          <Text style={[styles.stateLabel, { color: colors.icon }]}>
            {playback.state === 'PLAYING' ? 'Playing' : playback.state === 'PAUSED' ? 'Paused' : ''}
          </Text>
        ) : null}
      </View>

      <View style={styles.progressRow}>
        <Text style={[styles.timeText, { color: colors.icon }]}>{formatTime(playback.time)}</Text>
        <View style={[styles.seekTrack, { backgroundColor: isDark ? '#3a3a3a' : '#e0e0e0' }]}>
          <View
            style={[
              styles.seekFill,
              { backgroundColor: colors.tint, width: `${Math.min(progress * 100, 100)}%` as any },
            ]}
          />
        </View>
        <Text style={[styles.timeText, { color: colors.icon }]}>{formatTime(playback.duration)}</Text>
      </View>

      <View style={styles.controls}>
        <Pressable style={styles.skipBtn} onPress={() => onSeek(-30)} hitSlop={6}>
          <Rewind size={20} color={colors.text} />
        </Pressable>
        <Pressable style={[styles.playPauseBtn, { backgroundColor: colors.tint }]} onPress={onPlayPause}>
          {playback.state === 'PLAYING' ? (
            <Pause size={20} color="#fff" />
          ) : (
            <Play size={20} color="#fff" />
          )}
        </Pressable>
        <Pressable style={styles.skipBtn} onPress={() => onSeek(30)} hitSlop={6}>
          <FastForward size={20} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 10,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  deviceRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  connectedDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#4caf50' },
  deviceName: { fontSize: 14, fontWeight: '600' },
  stateLabel: { fontSize: 12 },

  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timeText: { fontSize: 12, width: 38, fontVariant: ['tabular-nums'] },
  seekTrack: { flex: 1, height: 5, borderRadius: 3, overflow: 'hidden' },
  seekFill: { height: '100%', borderRadius: 3 },

  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  skipBtn: { width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  playPauseBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
});

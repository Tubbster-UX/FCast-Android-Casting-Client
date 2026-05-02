import * as Notifications from 'expo-notifications';
import { Wifi } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { DeviceInfo } from 'fcast-sdk';

import { Colors } from '@/constants/theme';
import { useFCast } from '@/context/fcast-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { dismissCastNotification, sendCastNotification } from '@/utils/cast-notifications';
import { DeviceList } from '@/components/cast/device-list';
import { PendingCastCard } from '@/components/cast/pending-cast-card';
import { PlaybackPanel } from '@/components/cast/playback-panel';

export default function ReceiversScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const surfaceBg = isDark ? '#151718' : '#f5f5f5';

  useEffect(() => {
    Notifications.requestPermissionsAsync();
  }, []);

  const {
    devices,
    isDiscovering,
    startDiscovery,
    stopDiscovery,
    connectedDevice,
    connectionState,
    connectToDevice,
    disconnect,
    playback,
    pendingUrl,
    pendingContentType,
    cast,
    pause,
    play,
    seek,
    stop,
    setPendingUrl,
  } = useFCast();

  const playbackRef = useRef(playback);
  useEffect(() => { playbackRef.current = playback; }, [playback]);

  const castInfoRef = useRef<{ url: string; deviceName: string; contentType: string } | null>(null);

  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';

  // Handle notification action buttons
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const actionId = response.actionIdentifier;
      const current = playbackRef.current;
      if (actionId === 'pause') pause().catch(() => {});
      else if (actionId === 'play') play().catch(() => {});
      else if (actionId === 'rewind') seek(Math.max(0, current.time - 30)).catch(() => {});
      else if (actionId === 'forward') seek(Math.min(current.duration, current.time + 30)).catch(() => {});
      else if (actionId === 'stop') {
        stop().catch(() => {});
        disconnect();
        dismissCastNotification();
      }
    });
    return () => subscription.remove();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pause, play, seek, stop, disconnect]);

  // Update notification when playback state changes
  useEffect(() => {
    const info = castInfoRef.current;
    if (!isConnected || !info) return;
    sendCastNotification(info.url, info.deviceName, info.contentType, playback.state === 'PLAYING');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playback.state]);

  // Dismiss notification on disconnect
  useEffect(() => {
    if (!isConnected) {
      dismissCastNotification();
      castInfoRef.current = null;
    }
  }, [isConnected]);

  useEffect(() => {
    if (connectionState === 'connected' && pendingUrl) {
      cast(pendingUrl, pendingContentType).catch((err: Error) =>
        Alert.alert('Cast failed', err.message)
      );
      if (connectedDevice) {
        const info = { url: pendingUrl, deviceName: connectedDevice.name, contentType: pendingContentType };
        castInfoRef.current = info;
        sendCastNotification(info.url, info.deviceName, info.contentType, false);
      }
      setPendingUrl(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectionState, pendingUrl, connectedDevice]);

  const handleConnect = async (device: DeviceInfo) => {
    try {
      await connectToDevice(device);
    } catch (e: any) {
      Alert.alert('Connection failed', e.message);
    }
  };

  const handleDisconnect = async () => {
    await stop().catch(() => {});
    await disconnect();
    dismissCastNotification();
    castInfoRef.current = null;
  };

  const handleSeek = (delta: number) => {
    const next = Math.max(0, Math.min(playback.time + delta, playback.duration));
    seek(next).catch(() => {});
  };

  const handleCastNow = () => {
    if (!pendingUrl) return;
    cast(pendingUrl, pendingContentType).catch((e: Error) =>
      Alert.alert('Cast failed', e.message)
    );
    if (connectedDevice) {
      const info = { url: pendingUrl, deviceName: connectedDevice.name, contentType: pendingContentType };
      castInfoRef.current = info;
      sendCastNotification(info.url, info.deviceName, info.contentType, false);
    }
    setPendingUrl(null);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: surfaceBg }]}>
      <View style={[styles.header, { backgroundColor: surfaceBg, borderBottomColor: isDark ? '#2a2a2a' : '#e8e8e8' }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Cast</Text>
        <Pressable
          style={[styles.scanBtn, { backgroundColor: isDiscovering ? colors.tint + '22' : isDark ? '#2a2a2a' : '#ebebeb' }]}
          onPress={isDiscovering ? stopDiscovery : startDiscovery}
          hitSlop={8}
        >
          {isDiscovering ? (
            <ActivityIndicator color={colors.tint} size="small" />
          ) : (
            <Wifi size={20} color={colors.icon} />
          )}
        </Pressable>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {pendingUrl ? (
          <PendingCastCard
            pendingUrl={pendingUrl}
            pendingContentType={pendingContentType}
            isConnected={isConnected}
            onCastNow={handleCastNow}
          />
        ) : null}

        <DeviceList
          devices={devices}
          isDiscovering={isDiscovering}
          startDiscovery={startDiscovery}
          connectedDevice={connectedDevice}
          isConnected={isConnected}
          isConnecting={isConnecting}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
        />
      </ScrollView>

      {isConnected && (
        <PlaybackPanel
          playback={playback}
          connectedDevice={connectedDevice}
          onSeek={handleSeek}
          onPlayPause={() => (playback.state === 'PLAYING' ? pause() : play()).catch(() => {})}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: { fontSize: 28, fontWeight: '700', letterSpacing: -0.5 },
  scanBtn: { width: 38, height: 38, borderRadius: 19, justifyContent: 'center', alignItems: 'center' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, gap: 20, paddingBottom: 24 },
});

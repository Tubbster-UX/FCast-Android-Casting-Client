import { Monitor, Wifi } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DeviceInfo } from 'fcast-sdk';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Props {
  devices: DeviceInfo[];
  isDiscovering: boolean;
  startDiscovery: () => void;
  connectedDevice: DeviceInfo | null | undefined;
  isConnected: boolean;
  isConnecting: boolean;
  onConnect: (device: DeviceInfo) => void;
  onDisconnect: () => void;
}

export function DeviceList({
  devices,
  isDiscovering,
  startDiscovery,
  connectedDevice,
  isConnected,
  isConnecting,
  onConnect,
  onDisconnect,
}: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const cardBg = isDark ? '#1e2124' : '#fff';

  return (
    <View style={styles.section}>
      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionLabel, { color: colors.icon }]}>DEVICES</Text>
        {isDiscovering && <Text style={[styles.scanningLabel, { color: colors.tint }]}>Scanning…</Text>}
      </View>

      {devices.length === 0 && !isDiscovering ? (
        <View style={[styles.emptyCard, { backgroundColor: cardBg }]}>
          <Monitor size={36} color={colors.icon} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No devices found</Text>
          <Text style={[styles.emptyBody, { color: colors.icon }]}>
            Make sure your FCast receiver is on the same Wi-Fi network, then scan.
          </Text>
          <Pressable style={[styles.bigScanBtn, { backgroundColor: colors.tint }]} onPress={startDiscovery}>
            <Wifi size={18} color="#fff" />
            <Text style={styles.bigScanBtnText}>Scan for Devices</Text>
          </Pressable>
        </View>
      ) : isDiscovering && devices.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: cardBg }]}>
          <ActivityIndicator color={colors.tint} size="large" />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Scanning…</Text>
          <Text style={[styles.emptyBody, { color: colors.icon }]}>
            Looking for FCast receivers on your Wi-Fi network.
          </Text>
        </View>
      ) : (
        <View style={styles.deviceList}>
          {devices.map((item) => {
            const itemConnected = connectedDevice?.name === item.name && isConnected;
            const itemConnecting = isConnecting && connectedDevice?.name === item.name;
            return (
              <Pressable
                key={item.name}
                style={[
                  styles.deviceCard,
                  { backgroundColor: cardBg },
                  itemConnected && { borderLeftColor: '#4caf50', borderLeftWidth: 3 },
                ]}
                onPress={() => !itemConnected && !itemConnecting && onConnect(item)}
                android_ripple={{ color: colors.tint + '22' }}
              >
                <View style={styles.deviceLeft}>
                  <View
                    style={[
                      styles.deviceDot,
                      {
                        backgroundColor: itemConnected
                          ? '#4caf50'
                          : itemConnecting
                          ? colors.tint
                          : isDark
                          ? '#3a3a3a'
                          : '#ddd',
                      },
                    ]}
                  />
                  <View>
                    <Text style={[styles.deviceName, { color: colors.text }]}>{item.name}</Text>
                    <Text style={[styles.deviceAddr, { color: colors.icon }]}>
                      {item.addresses[0] ?? '…'}:{item.port}
                    </Text>
                  </View>
                </View>

                {itemConnecting ? (
                  <ActivityIndicator color={colors.tint} size="small" style={styles.deviceActionArea} />
                ) : itemConnected ? (
                  <Pressable
                    style={[styles.deviceChip, { backgroundColor: '#e5393522' }]}
                    onPress={onDisconnect}
                    hitSlop={8}
                  >
                    <Text style={[styles.deviceChipText, { color: '#e53935' }]}>Disconnect</Text>
                  </Pressable>
                ) : (
                  <View style={[styles.deviceChip, { backgroundColor: colors.tint + '1a' }]}>
                    <Text style={[styles.deviceChipText, { color: colors.tint }]}>Connect</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  scanningLabel: { fontSize: 12, fontWeight: '600' },

  emptyCard: { borderRadius: 16, padding: 28, alignItems: 'center', gap: 10 },
  emptyTitle: { fontSize: 17, fontWeight: '600', marginTop: 4 },
  emptyBody: { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  bigScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
  },
  bigScanBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },

  deviceList: { gap: 8 },
  deviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    padding: 14,
    paddingLeft: 16,
    overflow: 'hidden',
  },
  deviceLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  deviceDot: { width: 10, height: 10, borderRadius: 5 },
  deviceName: { fontSize: 15, fontWeight: '600' },
  deviceAddr: { fontSize: 12, marginTop: 2 },
  deviceActionArea: { paddingHorizontal: 4 },
  deviceChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  deviceChipText: { fontSize: 13, fontWeight: '600' },
});

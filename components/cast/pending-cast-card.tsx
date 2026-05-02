import { Cast } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { ctBadgeLabel } from '@/utils/cast-notifications';

interface Props {
  pendingUrl: string;
  pendingContentType: string;
  isConnected: boolean;
  onCastNow: () => void;
}

export function PendingCastCard({ pendingUrl, pendingContentType, isConnected, onCastNow }: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={[styles.card, { backgroundColor: colors.tint + '15', borderColor: colors.tint + '40' }]}>
      <View style={styles.row}>
        <View style={[styles.iconWrap, { backgroundColor: colors.tint + '22' }]}>
          <Cast size={24} color={colors.tint} />
        </View>
        <View style={styles.text}>
          <View style={styles.meta}>
            <Text style={[styles.readyLabel, { color: colors.tint }]}>Ready to Cast</Text>
            <View style={[styles.badge, { backgroundColor: colors.tint }]}>
              <Text style={styles.badgeText}>{ctBadgeLabel(pendingContentType)}</Text>
            </View>
          </View>
          <Text style={[styles.url, { color: colors.text }]} numberOfLines={2} ellipsizeMode="middle">
            {pendingUrl}
          </Text>
        </View>
      </View>

      {isConnected ? (
        <Pressable style={[styles.castBtn, { backgroundColor: colors.tint }]} onPress={onCastNow}>
          <Cast size={16} color="#fff" />
          <Text style={styles.castBtnText}>Cast Now</Text>
        </Pressable>
      ) : (
        <Text style={[styles.hint, { color: colors.icon }]}>Connect to a device to cast</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 14, borderWidth: 1, padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  text: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  readyLabel: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  url: { fontSize: 13, lineHeight: 18 },
  castBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 42,
    borderRadius: 10,
  },
  castBtnText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  hint: { fontSize: 12, textAlign: 'center' },
});

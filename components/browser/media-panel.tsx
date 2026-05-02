import { Cast } from 'lucide-react-native';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export interface DetectedMedia {
  url: string;
  contentType: string;
}

interface Props {
  media: DetectedMedia[];
  onCast: (item: DetectedMedia) => void;
}

export function MediaPanel({ media, onCast }: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: isDark ? '#151718' : '#f5f5f5', borderTopColor: isDark ? '#2a2a2a' : '#e8e8e8' },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.icon }]}>DETECTED MEDIA</Text>
        <View style={[styles.badge, { backgroundColor: colors.tint }]}>
          <Text style={styles.badgeText}>{media.length}</Text>
        </View>
      </View>
      <FlatList
        data={media}
        keyExtractor={(item) => item.url}
        style={styles.list}
        contentContainerStyle={{ gap: 8, padding: 12, paddingTop: 6 }}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: isDark ? '#1e2124' : '#fff' }]}>
            <View style={styles.cardLeft}>
              <View style={[styles.typeBadge, { backgroundColor: colors.tint + '22' }]}>
                <Text style={[styles.typeText, { color: colors.tint }]}>{item.contentType}</Text>
              </View>
              <Text style={[styles.url, { color: colors.text }]} numberOfLines={1} ellipsizeMode="middle">
                {item.url}
              </Text>
            </View>
            <Pressable style={[styles.castBtn, { backgroundColor: colors.tint }]} onPress={() => onCast(item)}>
              <Cast size={14} color="#fff" />
              <Text style={styles.castBtnText}>Cast</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { maxHeight: 230, borderTopWidth: StyleSheet.hairlineWidth },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 2,
  },
  title: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  list: { flexGrow: 0 },
  card: { flexDirection: 'row', alignItems: 'center', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, gap: 10 },
  cardLeft: { flex: 1, gap: 4 },
  typeBadge: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  typeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
  url: { fontSize: 12 },
  castBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8 },
  castBtnText: { color: '#fff', fontSize: 13, fontWeight: '600' },
});

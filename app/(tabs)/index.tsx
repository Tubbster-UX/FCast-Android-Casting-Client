import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConnectionPill } from '@/components/home/connection-pill';
import { SharedUrlCard } from '@/components/home/shared-url-card';
import { UrlInputRow } from '@/components/home/url-input-row';
import { Colors } from '@/constants/theme';
import { useFCast } from '@/context/fcast-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useShareIntentListener } from '@/hooks/use-share-intent';
import { inferContentType, isDirectMediaUrl, isDrmHost } from '@/utils/media-url-detector';

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { connectedDevice, connectionState, setPendingUrl, sharedUrl, clearSharedUrl } = useFCast();

  const [inputUrl, setInputUrl] = useState('');

  useShareIntentListener((_url) => {
    // Shared URLs are stored in context; surfaced via sharedUrl below
  });

  const handleResolve = async (rawUrl: string) => {
    const url = rawUrl.trim();
    if (!url) return;

    if (isDrmHost(url)) {
      Alert.alert('Unsupported', 'This video cannot be cast with FCast.\n\nThe site uses DRM-protected content.');
      return;
    }

    if (isDirectMediaUrl(url)) {
      setPendingUrl(url, inferContentType(url));
      router.push('/(tabs)/receivers');
    } else {
      setPendingUrl(null);
      router.push({ pathname: '/(tabs)/browser', params: { initialUrl: url } });
    }
  };

  const handlePaste = async () => {
    const text = await Clipboard.getStringAsync();
    if (text) setInputUrl(text);
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.container}>
          <Text style={[styles.title, { color: colors.text }]}>FCast</Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>Cast any video to your FCast receiver</Text>

          <ConnectionPill
            connectionState={connectionState}
            deviceName={connectedDevice?.name}
            onPress={() => router.push('/(tabs)/receivers')}
          />

          {sharedUrl ? (
            <SharedUrlCard
              url={sharedUrl}
              onCast={() => { handleResolve(sharedUrl); clearSharedUrl(); }}
              onDismiss={clearSharedUrl}
            />
          ) : null}

          <View style={styles.dividerRow}>
            <View style={[styles.line, { backgroundColor: colors.icon }]} />
            <Text style={[styles.dividerText, { color: colors.icon }]}>Paste a URL to cast</Text>
            <View style={[styles.line, { backgroundColor: colors.icon }]} />
          </View>

          <UrlInputRow
            value={inputUrl}
            onChange={setInputUrl}
            onSubmit={() => handleResolve(inputUrl)}
            onPaste={handlePaste}
          />

          <Pressable
            style={[styles.btn, { backgroundColor: colors.tint, marginTop: 8 }]}
            onPress={() => handleResolve(inputUrl)}
          >
            <Text style={styles.btnText}>Detect &amp; Cast</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={[styles.line, { backgroundColor: colors.icon }]} />
            <Text style={[styles.dividerText, { color: colors.icon }]}>or browse</Text>
            <View style={[styles.line, { backgroundColor: colors.icon }]} />
          </View>

          <Pressable
            style={[styles.btnOutline, { borderColor: colors.tint }]}
            onPress={() => router.push('/(tabs)/browser')}
          >
            <Text style={[styles.btnOutlineText, { color: colors.tint }]}>Open In-App Browser</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  container: { flex: 1, padding: 24, gap: 12 },
  title: { fontSize: 32, fontWeight: '700', marginTop: 16 },
  subtitle: { fontSize: 14, marginBottom: 4 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginVertical: 4 },
  line: { flex: 1, height: 1, opacity: 0.3 },
  dividerText: { fontSize: 12 },
  btn: { height: 44, borderRadius: 8, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  btnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  btnOutline: { height: 44, borderRadius: 8, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  btnOutlineText: { fontSize: 15, fontWeight: '600' },
});

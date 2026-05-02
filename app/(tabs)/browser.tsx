import { useLocalSearchParams, useRouter } from 'expo-router';
import { Globe, ShieldAlert } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import type { ShouldStartLoadRequest, WebViewNavigation } from 'react-native-webview/lib/WebViewTypes';

import { BrowserToolbar } from '@/components/browser/browser-toolbar';
import { MediaPanel } from '@/components/browser/media-panel';
import type { DetectedMedia } from '@/components/browser/media-panel';
import { MiniCastBar } from '@/components/browser/mini-cast-bar';
import { Colors } from '@/constants/theme';
import { useFCast } from '@/context/fcast-context';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { DIRECT_MEDIA_RE, WEBVIEW_INJECT_SCRIPT, inferContentType, isDrmHost } from '@/utils/media-url-detector';

const HOME_URL = 'about:blank';

// Matches Chrome 124 on Android — prevents sites from blocking WebView-based auth flows.
const CHROME_UA =
  'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';

function getDomainRoot(url: string): string | null {
  try {
    const { protocol, host } = new URL(url);
    return `${protocol}//${host}/`;
  } catch {
    return null;
  }
}

export default function BrowserScreen() {
  const router = useRouter();
  const { initialUrl } = useLocalSearchParams<{ initialUrl?: string }>();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';
  const { setPendingUrl, connectionState, connectedDevice, playback, pause, play, seek, stop } = useFCast();

  const isConnected = connectionState === 'connected';

  const webViewRef = useRef<WebView>(null);
  const [currentUrl, setCurrentUrl] = useState(initialUrl ?? HOME_URL);
  const [addressBar, setAddressBar] = useState(initialUrl ?? '');
  const [canGoBack, setCanGoBack] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detectedMedia, setDetectedMedia] = useState<DetectedMedia[]>([]);
  const [drmBlocked, setDrmBlocked] = useState(false);

  const intendedUrlRef = useRef<string | null>(initialUrl ?? null);

  const navigate = (url: string) => {
    const target = url.startsWith('http') ? url : `https://${url}`;
    setCurrentUrl(target);
    setAddressBar(target);
    setDetectedMedia([]);
    setDrmBlocked(false);
  };

  useEffect(() => {
    if (initialUrl) {
      intendedUrlRef.current = initialUrl;
      navigate(initialUrl);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  const addMedia = useCallback((urls: string[]) => {
    setDetectedMedia((prev) => {
      const existing = new Set(prev.map((m) => m.url));
      const fresh = [...new Set(urls)]
        .filter((u) => !existing.has(u))
        .map((u) => ({ url: u, contentType: inferContentType(u) }));
      return fresh.length ? [...prev, ...fresh] : prev;
    });
  }, []);

  const onShouldStartLoadWithRequest = useCallback(
    (req: ShouldStartLoadRequest): boolean => {
      const { url } = req;
      if (isDrmHost(url)) { setDrmBlocked(true); return true; }
      if (DIRECT_MEDIA_RE.test(url)) { addMedia([url]); return false; }
      return true;
    },
    [addMedia]
  );

  const onMessage = useCallback(
    (event: { nativeEvent: { data: string } }) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data);
        if (msg.type === 'mediaDetected' && Array.isArray(msg.urls)) addMedia(msg.urls);
        else if (msg.type === 'drmDetected') setDrmBlocked(true);
        else if (msg.type === 'resolveDebug') console.log('[FCast resolve]', msg.src, '→', msg.finalUrl, `(${msg.contentType})`);
      } catch {}
    },
    [addMedia]
  );

  const onNavigationStateChange = (state: WebViewNavigation) => {
    setCanGoBack(state.canGoBack);
    if (state.url && state.url !== 'about:blank') {
      setAddressBar(state.url);
      const intended = intendedUrlRef.current;
      if (intended && !state.loading && state.url !== intended) {
        const intendedDomain = getDomainRoot(intended);
        const currentDomain = getDomainRoot(state.url);
        if (intendedDomain && currentDomain && currentDomain === intendedDomain && state.url === currentDomain) {
          intendedUrlRef.current = null;
          navigate(intended);
        }
      }
    }
    setLoading(state.loading);
  };

  const handleCast = (media: DetectedMedia) => {
    setPendingUrl(media.url, media.contentType);
    if (connectionState !== 'connected') router.push('/(tabs)/receivers');
  };

  const handleSeek = (delta: number) => {
    const next = Math.max(0, Math.min(playback.time + delta, playback.duration));
    seek(next).catch(() => {});
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: isDark ? '#151718' : '#f5f5f5' }]}>
      <BrowserToolbar
        webViewRef={webViewRef}
        addressBar={addressBar}
        canGoBack={canGoBack}
        loading={loading}
        onAddressChange={setAddressBar}
        onNavigate={navigate}
      />

      {/* Auth nudge */}
      {initialUrl &&
        currentUrl !== HOME_URL &&
        !currentUrl.startsWith(getDomainRoot(initialUrl) ?? '__never__') &&
        !loading && (
          <View style={[styles.banner, { backgroundColor: isDark ? '#2a1f00' : '#fff8e1' }]}>
            <Text style={[styles.bannerText, { color: isDark ? '#ffcc80' : '#795548' }]}>
              Log in, then tap back or re-paste your URL. Cookies are saved for next time.
            </Text>
          </View>
        )}

      {/* DRM banner */}
      {drmBlocked && (
        <View style={[styles.banner, styles.drmBanner]}>
          <ShieldAlert size={15} color="#fff" />
          <Text style={styles.drmText}>DRM-protected — this video cannot be cast with FCast.</Text>
        </View>
      )}

      <WebView
        ref={webViewRef}
        style={styles.flex}
        source={currentUrl !== HOME_URL ? { uri: currentUrl } : undefined}
        injectedJavaScript={WEBVIEW_INJECT_SCRIPT}
        onMessage={onMessage}
        onShouldStartLoadWithRequest={onShouldStartLoadWithRequest}
        onNavigationStateChange={onNavigationStateChange}
        javaScriptEnabled
        domStorageEnabled
        userAgent={CHROME_UA}
        thirdPartyCookiesEnabled
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback
        mixedContentMode="compatibility"
      />

      {detectedMedia.length > 0 && <MediaPanel media={detectedMedia} onCast={handleCast} />}

      {isConnected && (
        <MiniCastBar
          connectedDevice={connectedDevice}
          playback={playback}
          onSeek={handleSeek}
          onPlayPause={() => (playback.state === 'PLAYING' ? pause() : play()).catch(() => {})}
          onStop={() => stop().catch(() => {})}
          onNavigateToReceivers={() => router.push('/(tabs)/receivers')}
        />
      )}

      {/* Empty placeholder */}
      {currentUrl === HOME_URL && detectedMedia.length === 0 && (
        <View style={[StyleSheet.absoluteFill, styles.placeholder]}>
          <View style={[styles.placeholderIconWrap, { backgroundColor: isDark ? '#1e2124' : '#fff' }]}>
            <Globe size={36} color={colors.icon} />
          </View>
          <Text style={[styles.placeholderTitle, { color: colors.text }]}>Browse the web</Text>
          <Text style={[styles.placeholderBody, { color: colors.icon }]}>
            Enter a URL above. Detected video streams will appear at the bottom, ready to cast.
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 9 },
  bannerText: { fontSize: 12, flex: 1 },
  drmBanner: { backgroundColor: '#c62828' },
  drmText: { color: '#fff', fontSize: 12, fontWeight: '500', flex: 1 },
  placeholder: { justifyContent: 'center', alignItems: 'center', gap: 12, padding: 40, paddingTop: 100 },
  placeholderIconWrap: { width: 72, height: 72, borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginBottom: 4 },
  placeholderTitle: { fontSize: 18, fontWeight: '700' },
  placeholderBody: { fontSize: 13, textAlign: 'center', lineHeight: 20, maxWidth: 280 },
});



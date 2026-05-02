import { ArrowLeft, Globe, Home, RefreshCw, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { WebView } from 'react-native-webview';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

function getDomainRoot(url: string): string | null {
  try {
    const { protocol, host } = new URL(url);
    return `${protocol}//${host}/`;
  } catch {
    return null;
  }
}

interface Props {
  webViewRef: React.RefObject<WebView | null>;
  addressBar: string;
  canGoBack: boolean;
  loading: boolean;
  onAddressChange: (text: string) => void;
  onNavigate: (url: string) => void;
}

export function BrowserToolbar({
  webViewRef,
  addressBar,
  canGoBack,
  loading,
  onAddressChange,
  onNavigate,
}: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  const domainRoot = getDomainRoot(addressBar);
  const showHomeBtn = domainRoot !== null && domainRoot !== addressBar;

  return (
    <View
      style={[
        styles.toolbar,
        { backgroundColor: isDark ? '#151718' : '#f5f5f5', borderBottomColor: isDark ? '#2a2a2a' : '#e8e8e8' },
      ]}
    >
      <Pressable
        style={[styles.iconBtn, !canGoBack && styles.iconBtnDisabled]}
        onPress={() => webViewRef.current?.goBack()}
        disabled={!canGoBack}
        hitSlop={8}
      >
        <ArrowLeft size={20} color={canGoBack ? colors.tint : colors.icon} />
      </Pressable>

      <View style={[styles.addressWrap, { backgroundColor: isDark ? '#1e2124' : '#fff' }]}>
        <Globe size={14} color={colors.icon} style={styles.addressIcon} />
        <TextInput
          style={[styles.addressInput, { color: colors.text }]}
          value={addressBar}
          onChangeText={onAddressChange}
          onSubmitEditing={() => onNavigate(addressBar)}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="go"
          selectTextOnFocus
          placeholder="Search or enter URL"
          placeholderTextColor={colors.icon}
        />
        {addressBar.length > 0 && (
          <Pressable onPress={() => onAddressChange('')} hitSlop={6}>
            <X size={14} color={colors.icon} />
          </Pressable>
        )}
      </View>

      {showHomeBtn && (
        <Pressable
          style={styles.iconBtn}
          onPress={() => { if (domainRoot) onNavigate(domainRoot); }}
          hitSlop={8}
        >
          <Home size={18} color={colors.icon} />
        </Pressable>
      )}

      <Pressable
        style={styles.iconBtn}
        onPress={() => { loading ? webViewRef.current?.stopLoading() : webViewRef.current?.reload(); }}
        hitSlop={8}
      >
        {loading ? <X size={20} color={colors.tint} /> : <RefreshCw size={18} color={colors.tint} />}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBtn: { width: 36, height: 36, justifyContent: 'center', alignItems: 'center', borderRadius: 18 },
  iconBtnDisabled: { opacity: 0.35 },
  addressWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 38,
    gap: 6,
  },
  addressIcon: { flexShrink: 0 },
  addressInput: { flex: 1, fontSize: 13, padding: 0 },
});

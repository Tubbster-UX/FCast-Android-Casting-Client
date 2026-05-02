import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface Props {
  value: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  onPaste: () => void;
}

export function UrlInputRow({ value, onChange, onSubmit, onPaste }: Props) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isDark = colorScheme === 'dark';

  return (
    <View style={styles.row}>
      <TextInput
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: colors.icon,
            backgroundColor: isDark ? '#1e2124' : '#fafafa',
          },
        ]}
        placeholder="https://example.com/video.mp4"
        placeholderTextColor={colors.icon}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        returnKeyType="go"
        onSubmitEditing={onSubmit}
      />
      <Pressable style={[styles.pasteBtn, { borderColor: colors.icon }]} onPress={onPaste}>
        <Text style={[styles.pasteBtnText, { color: colors.tint }]}>Paste</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 14,
  },
  pasteBtn: {
    height: 44,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
  },
  pasteBtnText: { fontSize: 14, fontWeight: '600' },
});

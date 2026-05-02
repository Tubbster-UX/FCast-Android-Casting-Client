import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import FCastSdk from 'fcast-sdk';

// Polls for a new share intent each time the app returns to the foreground.
// Calls onUrl when a shared URL is found.
export function useShareIntentListener(onUrl: (url: string) => void) {
  const lastUrl = useRef<string | null>(null);

  const check = async () => {
    if (Platform.OS !== 'android') return;
    try {
      const url = await FCastSdk.getSharedUrl();
      if (url && url !== lastUrl.current) {
        lastUrl.current = url;
        onUrl(url);
      }
    } catch {}
  };

  useEffect(() => {
    check();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    return () => sub.remove();
  }, []);
}

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Set up notification handler to display notifications when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: true,
  }),
});

export const CAST_NOTIFICATION_ID = 'fcast-casting';

export function ctBadgeLabel(contentType: string): string {
  if (!contentType) return 'Video';
  if (contentType.includes('mpegurl') || contentType.includes('m3u8')) return 'HLS';
  if (contentType.includes('dash')) return 'DASH';
  if (contentType.includes('webm')) return 'WebM';
  if (contentType.includes('mp4')) return 'MP4';
  if (contentType.includes('ogg')) return 'OGG';
  return 'Video';
}

async function setupCastNotificationCategories(isPlaying: boolean) {
  const categoryId = isPlaying ? 'casting-playing' : 'casting-paused';
  await Notifications.setNotificationCategoryAsync(categoryId, [
    { identifier: 'rewind', buttonTitle: '-30s', options: { opensAppToForeground: false } },
    isPlaying
      ? { identifier: 'pause', buttonTitle: 'Pause', options: { opensAppToForeground: false } }
      : { identifier: 'play', buttonTitle: 'Play', options: { opensAppToForeground: false } },
    { identifier: 'forward', buttonTitle: '+30s', options: { opensAppToForeground: false } },
    { identifier: 'stop', buttonTitle: 'Stop', options: { opensAppToForeground: false, isDestructive: true } },
  ]);
  return categoryId;
}

export async function sendCastNotification(
  url: string,
  deviceName: string,
  contentType: string,
  isPlaying = false,
) {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('casting', {
        name: 'Casting',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      await Notifications.requestPermissionsAsync();
    }

    const categoryId = await setupCastNotificationCategories(isPlaying);

    await Notifications.scheduleNotificationAsync({
      identifier: CAST_NOTIFICATION_ID,
      content: {
        title: 'Now Casting',
        body: `Casting to ${deviceName}`,
        categoryIdentifier: categoryId,
        sticky: true,
        data: { url, deviceName, contentType },
        android: { channelId: 'casting' },
      },
      trigger: null,
    });
  } catch (error) {
    console.error('Failed to send notification:', error);
  }
}

export async function dismissCastNotification() {
  await Notifications.dismissNotificationAsync(CAST_NOTIFICATION_ID).catch(() => {});
}

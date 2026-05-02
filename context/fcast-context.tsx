import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import FCastSdk from 'fcast-sdk';
import type { ConnectionState, DeviceInfo, PlaybackState } from 'fcast-sdk';

export interface PlaybackStatus {
  state: PlaybackState | 'IDLE';
  time: number;
  duration: number;
  volume: number;
}

interface FCastContextValue {
  // Discovery
  devices: DeviceInfo[];
  isDiscovering: boolean;
  startDiscovery: () => Promise<void>;
  stopDiscovery: () => Promise<void>;

  // Connection
  connectedDevice: DeviceInfo | null;
  connectionState: ConnectionState | 'disconnected';
  connectToDevice: (device: DeviceInfo) => Promise<void>;
  disconnect: () => Promise<void>;

  // Playback
  playback: PlaybackStatus;
  cast: (url: string, contentType: string) => Promise<void>;
  pause: () => Promise<void>;
  play: () => Promise<void>;
  seek: (time: number) => Promise<void>;
  stop: () => Promise<void>;

  // URL hand-off between tabs
  pendingUrl: string | null;
  pendingContentType: string;
  setPendingUrl: (url: string | null, contentType?: string) => void;

  // Share intent
  sharedUrl: string | null;
  clearSharedUrl: () => void;
}

const FCastContext = createContext<FCastContextValue | null>(null);

export function FCastProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [connectedDevice, setConnectedDevice] = useState<DeviceInfo | null>(null);
  const [connectionState, setConnectionState] = useState<ConnectionState | 'disconnected'>(
    'disconnected'
  );
  const [playback, setPlayback] = useState<PlaybackStatus>({
    state: 'IDLE',
    time: 0,
    duration: 0,
    volume: 1,
  });
  const [pendingUrl, setPendingUrlState] = useState<string | null>(null);
  const [pendingContentType, setPendingContentType] = useState('video/mp4');
  const [sharedUrl, setSharedUrl] = useState<string | null>(null);

  // Listen to SDK events
  useEffect(() => {
    const subs = [
      FCastSdk.addListener('onDeviceAvailable', (d) =>
        setDevices((prev) => {
          const idx = prev.findIndex((x) => x.name === d.name);
          return idx >= 0 ? prev.map((x, i) => (i === idx ? d : x)) : [...prev, d];
        })
      ),
      FCastSdk.addListener('onDeviceChanged', (d) =>
        setDevices((prev) => prev.map((x) => (x.name === d.name ? d : x)))
      ),
      FCastSdk.addListener('onDeviceRemoved', ({ name }) =>
        setDevices((prev) => prev.filter((x) => x.name !== name))
      ),
      FCastSdk.addListener('onConnectionStateChanged', ({ state }) =>
        setConnectionState(state)
      ),
      FCastSdk.addListener('onPlaybackStateChanged', ({ state }) =>
        setPlayback((p) => ({ ...p, state }))
      ),
      FCastSdk.addListener('onTimeChanged', ({ time }) =>
        setPlayback((p) => ({ ...p, time }))
      ),
      FCastSdk.addListener('onDurationChanged', ({ duration }) =>
        setPlayback((p) => ({ ...p, duration }))
      ),
      FCastSdk.addListener('onVolumeChanged', ({ volume }) =>
        setPlayback((p) => ({ ...p, volume }))
      ),
    ];
    return () => subs.forEach((s) => s.remove());
  }, []);

  // Check for shared URL on mount (Android share-sheet)
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    FCastSdk.getSharedUrl().then((url) => {
      if (url) setSharedUrl(url);
    });
  }, []);

  const startDiscovery = useCallback(async () => {
    setDevices([]);
    setIsDiscovering(true);
    await FCastSdk.startDiscovery();
  }, []);

  const stopDiscovery = useCallback(async () => {
    setIsDiscovering(false);
    await FCastSdk.stopDiscovery();
  }, []);

  const connectToDevice = useCallback(async (device: DeviceInfo) => {
    setConnectedDevice(device);
    setConnectionState('connecting');
    await FCastSdk.connectToDevice(device.name);
  }, []);

  const disconnect = useCallback(async () => {
    await FCastSdk.disconnect();
    setConnectedDevice(null);
    setConnectionState('disconnected');
    setPlayback({ state: 'IDLE', time: 0, duration: 0, volume: 1 });
  }, []);

  const cast = useCallback(
    async (url: string, contentType: string) => {
      await FCastSdk.cast(url, contentType);
    },
    []
  );

  const pause = useCallback(() => FCastSdk.pause(), []);
  const play = useCallback(() => FCastSdk.play(), []);
  const seek = useCallback((t: number) => FCastSdk.seek(t), []);
  const stop = useCallback(() => FCastSdk.stop(), []);

  const setPendingUrl = useCallback((url: string | null, contentType = 'video/mp4') => {
    setPendingUrlState(url);
    setPendingContentType(contentType);
  }, []);

  const clearSharedUrl = useCallback(() => setSharedUrl(null), []);

  return (
    <FCastContext.Provider
      value={{
        devices,
        isDiscovering,
        startDiscovery,
        stopDiscovery,
        connectedDevice,
        connectionState,
        connectToDevice,
        disconnect,
        playback,
        cast,
        pause,
        play,
        seek,
        stop,
        pendingUrl,
        pendingContentType,
        setPendingUrl,
        sharedUrl,
        clearSharedUrl,
      }}
    >
      {children}
    </FCastContext.Provider>
  );
}

export function useFCast() {
  const ctx = useContext(FCastContext);
  if (!ctx) throw new Error('useFCast must be used within FCastProvider');
  return ctx;
}

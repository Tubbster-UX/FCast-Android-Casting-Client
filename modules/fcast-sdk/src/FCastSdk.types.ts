export interface DeviceInfo {
  name: string;
  addresses: string[];
  port: number;
  protocol: string;
}

export type ConnectionState = 'connecting' | 'connected' | 'disconnected';
export type PlaybackState = 'PLAYING' | 'PAUSED' | 'BUFFERING' | 'IDLE';

export type FCastEventMap = {
  onDeviceAvailable: DeviceInfo;
  onDeviceChanged: DeviceInfo;
  onDeviceRemoved: { name: string };
  onConnectionStateChanged: { state: ConnectionState };
  onPlaybackStateChanged: { state: PlaybackState };
  onTimeChanged: { time: number };
  onDurationChanged: { duration: number };
  onVolumeChanged: { volume: number };
  onPlaybackError: { message: string };
};

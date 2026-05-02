import { NativeModule, requireNativeModule } from 'expo-modules-core';
import type { FCastEventMap } from './FCastSdk.types';

declare class FCastSdkModule extends NativeModule<FCastEventMap> {
  startDiscovery(): Promise<void>;
  stopDiscovery(): Promise<void>;
  connectToDevice(deviceName: string): Promise<void>;
  disconnect(): Promise<void>;
  cast(url: string, contentType: string): Promise<void>;
  pause(): Promise<void>;
  play(): Promise<void>;
  seek(time: number): Promise<void>;
  stop(): Promise<void>;
  setVolume(volume: number): Promise<void>;
  getSharedUrl(): Promise<string | null>;
}

export default requireNativeModule<FCastSdkModule>('FCastSdk');

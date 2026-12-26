import { Capacitor, registerPlugin } from '@capacitor/core';

export interface LanServerStatus {
  running: boolean;
  port: number;
  urls: string[];
  primaryUrl: string | null;
}

interface LanServerPluginInterface {
  start(options?: { port?: number }): Promise<LanServerStatus>;
  stop(): Promise<LanServerStatus>;
  status(): Promise<LanServerStatus>;
}

const LanServerNative = registerPlugin<LanServerPluginInterface>('LanServer');

export function isLanServerSupported(): boolean {
  return Capacitor.isNativePlatform();
}

export async function startLanServer(port = 8080): Promise<LanServerStatus> {
  if (!isLanServerSupported()) {
    throw new Error('Server LAN hanya tersedia di aplikasi Android.');
  }
  return LanServerNative.start({ port });
}

export async function stopLanServer(): Promise<LanServerStatus> {
  if (!isLanServerSupported()) {
    return { running: false, port: 8080, urls: [], primaryUrl: null };
  }
  return LanServerNative.stop();
}

export async function getLanServerStatus(): Promise<LanServerStatus> {
  if (!isLanServerSupported()) {
    return { running: false, port: 8080, urls: [], primaryUrl: null };
  }
  return LanServerNative.status();
}

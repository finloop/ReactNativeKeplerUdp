import type { KeplerTurboModule } from '@amazon-devices/keplerscript-turbomodule-api';
import { TurboModuleRegistry } from '@amazon-devices/keplerscript-turbomodule-api';

export interface ReactNativeKeplerUdp extends KeplerTurboModule {
  createSocket(options: {
    type: string;
    reuseAddr: boolean;
    reusePort: boolean;
    ipv6Only: boolean;
    recvBufferSize: number;
    sendBufferSize: number;
  }): number;

  bind(
    id: number,
    port: number,
    address: string,
    callback: () => void
  ): void;

  close(id: number, callback: () => void): void;

  send(
    id: number,
    base64String: string,
    port: number,
    address: string,
    callback: () => void
  ): void;

  connect(
    id: number,
    port: number,
    address: string,
    callback: () => void
  ): void;

  disconnect(id: number): void;

  addMembership(
    id: number,
    multicastAddress: string,
    multicastInterface: string
  ): void;

  dropMembership(
    id: number,
    multicastAddress: string,
    multicastInterface: string
  ): void;

  setBroadcast(id: number, flag: boolean): void;
  setMulticastTTL(id: number, ttl: number): void;
  setMulticastLoopback(id: number, flag: boolean): void;
  setMulticastInterface(id: number, multicastInterface: string): void;
  setTTL(id: number, ttl: number): void;

  address(id: number): Object;
  remoteAddress(id: number): Object;

  getRecvBufferSize(id: number): number;
  getSendBufferSize(id: number): number;
  setRecvBufferSize(id: number, size: number): void;
  setSendBufferSize(id: number, size: number): void;

  ref(id: number): void;
  unref(id: number): void;

  addListener(eventType: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<ReactNativeKeplerUdp>(
  'ReactNativeKeplerUdp',
);
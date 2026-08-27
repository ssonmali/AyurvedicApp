import {useSyncExternalStore} from 'react';
import NetInfo from '@react-native-community/netinfo';

export interface ConnectivityState {
  readonly isConnected: boolean;
  readonly isInternetReachable: boolean;
}

let state: ConnectivityState = {isConnected: true, isInternetReachable: true};
const listeners = new Set<() => void>();

const emit = (next: ConnectivityState): void => {
  if (next.isConnected === state.isConnected && next.isInternetReachable === state.isInternetReachable) {
    return;
  }
  state = next;
  listeners.forEach(listener => listener());
};

/** Starts the single NetInfo subscription for the whole app. */
export const startConnectivityMonitor = (): (() => void) =>
  NetInfo.addEventListener(info =>
    emit({
      isConnected: info.isConnected ?? false,
      isInternetReachable: info.isInternetReachable ?? info.isConnected ?? false,
    }),
  );

export const getConnectivity = (): ConnectivityState => state;
export const isOnline = (): boolean => state.isConnected && state.isInternetReachable;

const subscribe = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useConnectivity = (): ConnectivityState =>
  useSyncExternalStore(subscribe, getConnectivity, getConnectivity);

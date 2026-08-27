import React, {useMemo} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {createAsyncStoragePersister} from '@tanstack/query-async-storage-persister';
import {PersistQueryClientProvider} from '@tanstack/react-query-persist-client';
import {onlineManager} from '@tanstack/react-query';
import NetInfo from '@react-native-community/netinfo';
import {createQueryClient} from '@core/api/queryClient';
import {STORAGE_KEYS} from '@core/storage/storage';

const CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * React Query's default online detection is browser-based and reports the app
 * as permanently offline on React Native, which pauses every query. Bind it to
 * NetInfo instead — this is what makes `refetchOnReconnect` actually fire.
 */
onlineManager.setEventListener(setOnline =>
  NetInfo.addEventListener(state =>
    setOnline(Boolean(state.isConnected && (state.isInternetReachable ?? true))),
  ),
);

/**
 * Persisting the query cache is what makes the app readable offline: the last
 * successful doctor / product / record pages are rehydrated at cold start and
 * revalidated in the background once a connection returns.
 */
export const QueryProvider = ({children}: {children: React.ReactNode}) => {
  const client = useMemo(createQueryClient, []);
  const persister = useMemo(
    () =>
      createAsyncStoragePersister({
        storage: AsyncStorage,
        key: STORAGE_KEYS.queryCache,
        throttleTime: 2_000,
      }),
    [],
  );

  return (
    <PersistQueryClientProvider
      client={client}
      persistOptions={{persister, maxAge: CACHE_MAX_AGE_MS}}>
      {children}
    </PersistQueryClientProvider>
  );
};

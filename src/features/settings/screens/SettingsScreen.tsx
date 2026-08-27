import React, {useCallback} from 'react';
import {ScrollView, View} from 'react-native';
import {Badge, Button, Card, Divider, Screen, SegmentedControl, Text} from '@ds/components';
import {useToast} from '@ds/components/Toast';
import {useThemeMode, useTheme} from '@ds/theme/ThemeProvider';
import type {ThemeMode} from '@ds/theme/themes';
import {env} from '@core/config/env';
import {FEATURE_FLAGS, type FeatureFlag} from '@core/config/featureFlags';
import {applyRemoteFlags, useFeatureFlag} from '@core/config/useFeatureFlag';
import {useConnectivity} from '@core/offline/connectivity';
import {getPendingTasks, drainSyncQueue} from '@core/offline/syncQueue';
import {useSessionStore} from '@core/auth/sessionStore';

const THEME_OPTIONS: readonly {value: ThemeMode; label: string}[] = [
  {value: 'light', label: 'Light'},
  {value: 'dark', label: 'Dark'},
  {value: 'system', label: 'System'},
];

const FLAG_LABELS: Partial<Record<FeatureFlag, string>> = {
  shopWishlist: 'Wishlist',
  offlineBookingQueue: 'Offline bookings',
  recordsAttachmentPreview: 'Attachment previews',
};

export const SettingsScreen = () => {
  const theme = useTheme();
  const toast = useToast();
  const {mode, setMode} = useThemeMode();
  const {isConnected} = useConnectivity();
  const expire = useSessionStore(state => state.expire);
  const sessionStatus = useSessionStore(state => state.status);

  const pending = getPendingTasks().length;

  const syncNow = useCallback(async () => {
    const {synced, failed} = await drainSyncQueue();
    toast.show({
      tone: failed > 0 ? 'warning' : 'success',
      message: `Synced ${synced}${failed > 0 ? `, ${failed} failed` : ''}.`,
    });
  }, [toast]);

  return (
    <Screen testID="settings-screen">
      <ScrollView contentContainerStyle={{padding: theme.spacing.lg}}>
        <Text variant="title" accessibilityRole="header">
          Appearance
        </Text>
        <Card style={{marginTop: theme.spacing.md}}>
          <Text variant="label" color="textSecondary" style={{marginBottom: theme.spacing.sm}}>
            THEME
          </Text>
          <SegmentedControl
            options={THEME_OPTIONS}
            value={mode}
            onChange={setMode}
            accessibilityLabel="Choose the app theme"
            testID="theme-mode"
          />
          <Text variant="caption" color="textSecondary" style={{marginTop: theme.spacing.sm}}>
            Your choice is remembered. "System" follows your device setting.
          </Text>
        </Card>

        <Text
          variant="title"
          accessibilityRole="header"
          style={{marginTop: theme.spacing.xl}}>
          Sync
        </Text>
        <Card style={{marginTop: theme.spacing.md}}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text variant="body">Connection</Text>
            <Badge
              label={isConnected ? 'Online' : 'Offline'}
              tone={isConnected ? 'success' : 'warning'}
            />
          </View>
          <Divider />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text variant="body">Queued for sync</Text>
            <Text variant="subtitle">{pending}</Text>
          </View>
          <Button
            testID="sync-now"
            label="Sync now"
            variant="secondary"
            onPress={syncNow}
            disabled={!isConnected}
            style={{marginTop: theme.spacing.md}}
          />
        </Card>

        {FEATURE_FLAGS.devTools ? (
          <>
            <Text
              variant="title"
              accessibilityRole="header"
              style={{marginTop: theme.spacing.xl}}>
              Developer
            </Text>
            <Card style={{marginTop: theme.spacing.md}}>
              <Text variant="label" color="textSecondary">
                ENVIRONMENT
              </Text>
              <Text variant="body">
                {env.name} · {env.enableMockServer ? 'mock server' : env.apiBaseUrl}
              </Text>
              <Divider />

              <Text variant="label" color="textSecondary" style={{marginBottom: theme.spacing.sm}}>
                FEATURE FLAGS
              </Text>
              {(Object.keys(FLAG_LABELS) as FeatureFlag[]).map(flag => (
                <FlagRow key={flag} flag={flag} label={FLAG_LABELS[flag] ?? flag} />
              ))}

              <Divider />
              <Text variant="label" color="textSecondary">
                SESSION · {sessionStatus}
              </Text>
              <Button
                testID="simulate-expiry"
                label="Simulate session expiry"
                variant="ghost"
                onPress={expire}
                accessibilityHint="Shows the session-expired dialog"
                style={{marginTop: theme.spacing.sm}}
              />
            </Card>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
};

/**
 * Flags are toggled through `applyRemoteFlags` — the same entry point a remote
 * config payload uses — so this panel exercises the real path.
 */
const FlagRow = ({flag, label}: {readonly flag: FeatureFlag; readonly label: string}) => {
  const theme = useTheme();
  const enabled = useFeatureFlag(flag);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: theme.spacing.sm,
      }}>
      <Text variant="body">{label}</Text>
      <Button
        testID={`flag-${flag}`}
        label={enabled ? 'On' : 'Off'}
        variant={enabled ? 'primary' : 'ghost'}
        onPress={() => applyRemoteFlags({[flag]: !enabled})}
        accessibilityHint={`Turns ${label} ${enabled ? 'off' : 'on'}`}
      />
    </View>
  );
};

import React, {useCallback} from 'react';
import {Modal, StyleSheet, View} from 'react-native';
import {Button, Text} from '@ds/components';
import {useSessionStore} from '@core/auth/sessionStore';
import {useTheme} from '@ds/theme/ThemeProvider';

/**
 * Session expiry is a global condition, not a per-screen one: any request can
 * surface it. Rather than each screen handling a 401, the auth layer flips the
 * session status and this gate takes over the app.
 *
 * Rendered above the navigator so what the user was reading stays behind it —
 * cached content is still valid, only writes need a live session.
 */
export const SessionGate = ({children}: {children: React.ReactNode}) => {
  const theme = useTheme();
  const status = useSessionStore(state => state.status);
  const signOut = useSessionStore(state => state.signOut);

  const handleSignOut = useCallback(() => {
    void signOut();
  }, [signOut]);

  return (
    <>
      {children}
      <Modal
        visible={status === 'expired'}
        transparent
        animationType="fade"
        accessibilityViewIsModal
        onRequestClose={handleSignOut}>
        <View style={styles.backdrop}>
          <View
            testID="session-expired-dialog"
            style={{
              width: '84%',
              backgroundColor: theme.colors.surface,
              borderRadius: theme.radius.lg,
              padding: theme.spacing.xl,
            }}>
            <Text variant="title" accessibilityRole="header">
              Your session expired
            </Text>
            <Text variant="body" color="textSecondary" style={{marginTop: theme.spacing.sm}}>
              Sign in again to book consultations or place orders. Anything already saved on
              this device — your cart, wishlist and queued bookings — is untouched.
            </Text>
            <Button
              testID="session-signin"
              label="Sign in again"
              onPress={handleSignOut}
              style={{marginTop: theme.spacing.xl}}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
});

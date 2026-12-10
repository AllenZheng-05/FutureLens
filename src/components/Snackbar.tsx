import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../theme';

type Props = {
  message: string;
  actionLabel?: string;
  // Undo or retry action; the bar stays put until the user taps or it times out.
  onAction?: () => void;
  onDismiss: () => void;
  // Milliseconds before the bar hides itself.
  duration?: number;
};

// Figma: dark confirmation bar used after a draft-changing action.
export function Snackbar({
  message,
  actionLabel = 'Undo',
  onAction,
  onDismiss,
  duration = 6000,
}: Props) {
  // Keep the latest dismiss callback without restarting the timer every render.
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(message);
    const timer = setTimeout(() => dismissRef.current(), duration);
    return () => clearTimeout(timer);
  }, [message, duration]);

  return (
    <View accessibilityLiveRegion="polite" style={styles.bar}>
      <Text style={styles.message}>{message}</Text>
      {onAction && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${actionLabel}: ${message}`}
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <Text style={styles.actionLabel}>{actionLabel}</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.space.md,
    paddingLeft: theme.space.lg,
    paddingRight: theme.space.sm,
    borderRadius: 12,
    backgroundColor: theme.colors.ink,
  },
  message: { flex: 1, color: theme.colors.surface, fontSize: 15, lineHeight: 20 },
  action: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.space.md,
  },
  actionLabel: { color: theme.colors.surface, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  pressed: { opacity: 0.7 },
});

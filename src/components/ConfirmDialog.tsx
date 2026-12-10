import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { theme } from '../theme';

type Props = {
  visible: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

// Figma: confirmation sheet used before an action changes what the user wrote.
export function ConfirmDialog({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={onCancel}
          style={styles.backdrop}
        />
        <View
          accessibilityViewIsModal
          importantForAccessibility="yes"
          onAccessibilityEscape={onCancel}
          style={styles.dialog}
        >
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {body && <Text style={styles.body}>{body}</Text>}
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              onPress={onCancel}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            >
              <Text style={styles.cancelLabel}>{cancelLabel}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={onConfirm}
              style={({ pressed }) => [styles.button, styles.primaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.primaryLabel}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: theme.space.xl },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: theme.colors.backdrop,
  },
  dialog: {
    width: '100%',
    maxWidth: 340,
    padding: theme.space.xl,
    gap: theme.space.sm,
    backgroundColor: theme.colors.surface,
    borderRadius: 24,
  },
  title: { color: theme.colors.ink, fontSize: 17, fontWeight: '600', lineHeight: 24, textAlign: 'center' },
  body: { color: theme.colors.ink600, fontSize: 15, lineHeight: 22, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: theme.space.md, marginTop: theme.space.md },
  button: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    backgroundColor: theme.colors.background,
    paddingHorizontal: theme.space.sm,
  },
  primaryButton: { backgroundColor: theme.colors.primary },
  cancelLabel: { color: theme.colors.ink, fontSize: 16, fontWeight: '600', lineHeight: 22 },
  primaryLabel: { color: theme.colors.surface, fontSize: 16, fontWeight: '600', lineHeight: 22 },
  pressed: { opacity: 0.7 },
});

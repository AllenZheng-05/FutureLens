import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { joinGroupNames } from '../data/readerGroups';
import { theme } from '../theme';

type Props = {
  visible: boolean;
  // Sentence names of the readers rated medium or high, worst first.
  concernNames: readonly string[];
  onCancel: () => void;
  onContinueUnchanged: () => void;
};

// Figma: Check - 5a. Confirms keeping the draft unchanged when some readers could
// misread it. DP6 (C12): renamed from "Post anyway", which sounded like it
// publishes. Future Lens never posts; this only moves on to Ready to share.
// DP6 (C14): names the groups ("Employers and No-context readers") instead of
// a bare count ("2 readers"), so the choice is concrete.
export function ContinueUnchangedDialog({ visible, concernNames, onCancel, onContinueUnchanged }: Props) {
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
          <Text accessibilityRole="header" style={styles.title}>Continue without changes?</Text>
          <Text style={styles.body}>
            {joinGroupNames(concernNames)} may misread this. It’s your call.
          </Text>
          <Text style={styles.note}>Future Lens won’t post anything. You copy it and post it yourself.</Text>
          <View style={styles.buttons}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel and go back to the readings"
              onPress={onCancel}
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            >
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Continue without changes"
              onPress={onContinueUnchanged}
              style={({ pressed }) => [styles.button, styles.primaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.primaryLabel}>Continue</Text>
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
  note: { color: theme.colors.muted, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: theme.space.md, marginTop: theme.space.md },
  button: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.button,
    backgroundColor: theme.colors.background,
  },
  primaryButton: { backgroundColor: theme.colors.primary },
  cancelLabel: { color: theme.colors.ink, fontSize: 16, fontWeight: '600', lineHeight: 22 },
  primaryLabel: { color: theme.colors.surface, fontSize: 16, fontWeight: '600', lineHeight: 22 },
  pressed: { opacity: 0.7 },
});

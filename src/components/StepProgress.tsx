import { StyleSheet, Text, View } from 'react-native';

import { theme } from '../theme';

type Props = { current: number; total: number; label?: string };

// "Step 2 of 4" above the bar (L4). Segments up to and including the current
// step use the one primary color on every setup screen.
export function StepProgress({ current, total, label = 'Setup progress' }: Props) {
  const stepText = `Step ${current} of ${total}`;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 1, max: total, now: current, text: stepText }}
      style={styles.wrapper}
    >
      <Text style={styles.stepText}>{stepText}</Text>
      <View style={styles.progress}>
        {Array.from({ length: total }, (_, step) => (
          <View key={step} style={[styles.segment, step < current && styles.filled]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  stepText: { color: theme.colors.ink600, fontSize: 13, fontWeight: '600', lineHeight: 16 },
  progress: { flexDirection: 'row', gap: theme.space.sm },
  segment: { flex: 1, height: 4, borderRadius: 2, backgroundColor: theme.colors.border },
  filled: { backgroundColor: theme.colors.primary },
});

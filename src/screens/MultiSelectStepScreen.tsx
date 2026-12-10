import { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '../components/BackHeader';
import { OptionCard } from '../components/OptionCard';
import { PrimaryButton } from '../components/PrimaryButton';
import { StepProgress } from '../components/StepProgress';
import { TextButton } from '../components/TextButton';
import { theme } from '../theme';
import type { LensOption } from '../types/lens';

type Props<T extends string> = {
  step: number;
  totalSteps: number;
  title: string;
  // What this step changes; shown before "Choose all that apply."
  subtitle: string;
  options: readonly LensOption<T>[];
  initialIds?: readonly T[];
  backLabel: string;
  skipLabel: string;
  onBack: () => void;
  onSkip: () => void;
  onContinue: (ids: readonly T[]) => void;
};

// Shared layout for the multi-select Lens setup steps (goals, perspectives, topics).
// Skip for now always moves on to the next step with nothing chosen; header Back
// leaves or goes back a step (L2).
// Selections live in component state; the page stays mounted, so they survive navigation.
// initialIds seeds that state, e.g. when App remounts the step to edit saved choices.
export function MultiSelectStepScreen<T extends string>({
  step, totalSteps, title, subtitle, options, initialIds = [], backLabel, skipLabel, onBack, onSkip, onContinue,
}: Props<T>) {
  const insets = useSafeAreaInsets();
  const [selectedIds, setSelectedIds] = useState<readonly T[]>(initialIds);
  const orderedIds = options.filter(option => selectedIds.includes(option.id)).map(option => option.id);

  function toggle(id: T) {
    setSelectedIds(previous => previous.includes(id)
      ? previous.filter(selectedId => selectedId !== id)
      : [...previous, id]);
  }

  function continueWithSelection() {
    if (orderedIds.length === 0) return;
    onContinue(orderedIds);
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <BackHeader
        title="Lens setup"
        backLabel={backLabel}
        backText="Back"
        onBack={onBack}
        centerContent={<StepProgress current={step} total={totalSteps} label="Lens setup progress" />}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.introduction}>
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
          {/* Separate line so multi-select is obvious next to the square checkboxes (L3). */}
          <Text style={styles.chooseAll}>Choose all that apply</Text>
        </View>

        <View style={styles.options}>
          {options.map(option => (
            <OptionCard
              key={option.id}
              label={option.label}
              description={option.description}
              selected={selectedIds.includes(option.id)}
              onPress={() => toggle(option.id)}
            />
          ))}
        </View>
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, 16) + 48 }]}>
        <TextButton label="Skip for now" accessibilityLabel={skipLabel} onPress={onSkip} />
        <PrimaryButton label="Next" disabled={orderedIds.length === 0} onPress={continueWithSelection} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: theme.space.lg, paddingTop: 28, paddingBottom: theme.space.xl },
  introduction: { paddingHorizontal: theme.space.xs },
  title: { color: theme.colors.ink, fontSize: 24, fontWeight: '700', lineHeight: 32 },
  subtitle: { marginTop: theme.space.sm, color: theme.colors.secondaryText, fontSize: 16, lineHeight: 22 },
  chooseAll: { marginTop: theme.space.md, color: theme.colors.ink600, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  options: { marginTop: theme.space.xl, gap: theme.space.md },
  actions: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.sm, gap: theme.space.sm },
});

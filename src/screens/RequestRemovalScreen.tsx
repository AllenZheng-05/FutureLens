import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '../components/BackHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { removalReasons } from '../data/findingActions';
import { theme } from '../theme';
import type { DemoFootprintFinding } from '../types/footprint';

type Props = {
  finding: DemoFootprintFinding | undefined;
  onBack: () => void;
  onSend: () => void;
};

type RemovalTarget = { kind: 'listing' | 'mention'; site: string; page: string; excerpt?: string };

// Listings carry their own site and page; mentions name the site that hosts them.
function removalTargetOf(finding: DemoFootprintFinding | undefined): RemovalTarget | null {
  if (!finding) return null;
  const { detail } = finding;
  if (detail.kind === 'listing') return { kind: 'listing', site: detail.site, page: detail.page };
  if (detail.removal) return { kind: 'mention', ...detail.removal, excerpt: detail.text };
  return null;
}

// Figma: Footprint - 12 (76:1310), also used for Ask for removal on mentions.
// Nothing is sent; the finding is only marked as requested.
export function RequestRemovalScreen({ finding, onBack, onSend }: Props) {
  const insets = useSafeAreaInsets();
  const target = removalTargetOf(finding);
  const reasons = removalReasons[target?.kind ?? 'listing'];
  const [reasonId, setReasonId] = useState(reasons[0].id);
  const [message, setMessage] = useState(reasons[0].message);
  const [choosingReason, setChoosingReason] = useState(false);
  // Fictional demo address; the site would reply here.
  const [replyTo, setReplyTo] = useState('jordan.j@example.com');
  if (!target) return null;
  const replyToValid = /^\S+@\S+\.\S+$/.test(replyTo.trim());
  const reason = reasons.find(option => option.id === reasonId) ?? reasons[0];

  function chooseReason(id: string) {
    const next = reasons.find(option => option.id === id);
    if (!next) return;
    // Keep the user's own wording; only swap in a template they haven't changed.
    if (message === reason.message) setMessage(next.message);
    setReasonId(id);
    setChoosingReason(false);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <StatusBar barStyle="dark-content" />
      <BackHeader title="Request removal" backLabel="Back to Review item" onBack={onBack} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
      >
        <View style={styles.field}>
          <Text style={styles.label}>Site</Text>
          <View style={styles.box}>
            <Text style={styles.value}>{target.site}</Text>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Page</Text>
          <View style={styles.box}>
            <Text style={styles.value}>{target.page}</Text>
          </View>
        </View>

        {target.excerpt && (
          <View style={styles.field}>
            <Text style={styles.label}>Mention</Text>
            <View style={[styles.box, styles.excerpt]}>
              <Text style={styles.excerptText}>“{target.excerpt}”</Text>
            </View>
          </View>
        )}

        <View style={styles.field}>
          <Text style={styles.label}>Reason</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Reason: ${reason.label}`}
            accessibilityHint="Opens the list of reasons"
            accessibilityState={{ expanded: choosingReason }}
            onPress={() => setChoosingReason(open => !open)}
            style={({ pressed }) => [styles.box, styles.picker, pressed && styles.pressed]}
          >
            <Text style={styles.value}>{reason.label}</Text>
            <Text accessible={false} style={styles.chevron}>{choosingReason ? '⌃' : '⌄'}</Text>
          </Pressable>
          {choosingReason && (
            <View accessibilityRole="radiogroup" accessibilityLabel="Reason" style={styles.options}>
              {reasons.map(option => (
                <Pressable
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: option.id === reasonId }}
                  onPress={() => chooseReason(option.id)}
                  style={({ pressed }) => [styles.option, pressed && styles.pressed]}
                >
                  <Text style={[styles.value, option.id === reasonId && styles.selected]}>{option.label}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <TextInput
          accessibilityLabel="Message to the site"
          multiline
          textAlignVertical="top"
          value={message}
          onChangeText={setMessage}
          style={styles.message}
        />

        <View style={styles.field}>
          <Text style={styles.label}>Reply to</Text>
          <TextInput
            accessibilityLabel="Email address for the site's reply"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            value={replyTo}
            onChangeText={setReplyTo}
            style={[styles.box, styles.value]}
          />
          <Text style={styles.hint}>
            {replyToValid
              ? `${target.site} replies to this address, usually within 30 days. This demo doesn’t send anything.`
              : 'Enter an email address so the site can confirm the removal.'}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <PrimaryButton
          label="Send removal request"
          disabled={message.trim().length === 0 || !replyToValid}
          onPress={onSend}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  content: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.sm, paddingBottom: theme.space.xl, gap: theme.space.md },
  field: { gap: 6 },
  label: { color: theme.colors.muted, fontSize: 13, lineHeight: 18 },
  box: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.accountBorder,
    borderRadius: 12,
  },
  value: { color: theme.colors.ink, fontSize: 15, lineHeight: 22 },
  picker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chevron: { color: theme.colors.ink600, fontSize: 16, lineHeight: 20 },
  options: { overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border, borderRadius: 12, backgroundColor: theme.colors.surface },
  option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: theme.space.lg },
  selected: { color: theme.colors.primary, fontWeight: '600' },
  excerpt: { paddingVertical: theme.space.md, backgroundColor: theme.colors.disabledFill, borderWidth: 0 },
  excerptText: { color: theme.colors.ink600, fontSize: 15, fontStyle: 'italic', lineHeight: 22 },
  message: {
    minHeight: 120,
    marginTop: theme.space.xs,
    padding: theme.space.lg,
    color: theme.colors.ink,
    fontSize: 15,
    lineHeight: 22,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
  },
  actions: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.sm },
  hint: { color: theme.colors.muted, fontSize: 12, lineHeight: 17 },
  pressed: { opacity: 0.7 },
});

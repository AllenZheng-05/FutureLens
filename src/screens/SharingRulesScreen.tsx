import { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackHeader } from '../components/BackHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { RuleCard } from '../components/RuleCard';
import { SegmentedControl } from '../components/SegmentedControl';
import { StepProgress } from '../components/StepProgress';
import { accountOptions, defaultSharingRules, sensitiveTopicPhrases, sharingAudienceOptions, topicOptions } from '../data/lensOptions';
import { lensOnlyWarns } from '../data/plainLanguage';
import { theme } from '../theme';
import type { LensAccount, SharingAudience, SharingRules, TopicId } from '../types/lens';

type Props = {
  topicIds: readonly TopicId[];
  initialRules?: SharingRules;
  backLabel?: string;
  onBack: () => void;
  onReview: (rules: SharingRules) => void;
};

const accountSegments = accountOptions.map(option => ({ value: option.id, label: option.label }));
const audienceSegments = sharingAudienceOptions.map(option => ({ value: option.id, label: option.label }));

// Lens setup Step 4: one Public/Friends/Private rule per watched topic, per account.
// Rules are kept for every topic, so going back and changing Step 3 does not lose them.
// DP6 (L5): says up front that Lens never changes settings, defines both accounts,
// and explains Public / Friends / Private with a legend. L6: caution on Public.
export function SharingRulesScreen({
  topicIds, initialRules = defaultSharingRules, backLabel = 'Back to topics', onBack, onReview,
}: Props) {
  const insets = useSafeAreaInsets();
  const [account, setAccount] = useState<LensAccount>('public');
  const [rules, setRules] = useState<SharingRules>(initialRules);
  const topics = topicOptions.filter(topic => topicIds.includes(topic.id));
  const selectedAccount = accountOptions.find(option => option.id === account);

  function setRule(topic: TopicId, audience: SharingAudience) {
    setRules(previous => ({ ...previous, [account]: { ...previous[account], [topic]: audience } }));
  }

  function cautionFor(topic: TopicId) {
    const phrase = sensitiveTopicPhrases[topic];
    if (!phrase || rules[account][topic] !== 'public') return undefined;
    return `Caution: ${phrase.charAt(0).toLowerCase()}${phrase.slice(1)} can follow you for years. With Public, Lens won't warn you about them on this account.`;
  }

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <BackHeader
        title="Lens setup"
        backLabel={backLabel}
        backText="Back"
        onBack={onBack}
        centerContent={<StepProgress current={4} total={4} label="Lens setup progress" />}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.introduction}>
          <Text accessibilityRole="header" style={styles.title}>Who should see what?</Text>
          <Text style={styles.subtitle}>
            For each topic, choose who it's OK for. When a post reaches more people than that, Lens warns you.
          </Text>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeText}>{lensOnlyWarns}</Text>
        </View>

        <View style={styles.legend} accessible accessibilityLabel={`What the choices mean. ${sharingAudienceOptions.map(option => `${option.label}: ${option.description}`).join('. ')}.`}>
          {sharingAudienceOptions.map(option => (
            <View key={option.id} style={styles.legendRow}>
              <Text style={styles.legendLabel}>{option.label}</Text>
              <Text style={styles.legendText}>{option.description}</Text>
            </View>
          ))}
        </View>

        <View style={styles.accountSwitch}>
          <Text style={styles.sectionLabel}>Set rules for</Text>
          <SegmentedControl
            variant="pill"
            options={accountSegments}
            value={account}
            onChange={setAccount}
            accessibilityLabel="Account to set rules for"
          />
          {selectedAccount?.description && (
            <Text accessibilityLiveRegion="polite" style={styles.accountDescription}>{selectedAccount.description}</Text>
          )}
        </View>

        {topics.length > 0 ? (
          <View style={styles.rules}>
            <Text style={styles.sectionLabel}>{`On your ${account} account`}</Text>
            {topics.map(topic => (
              <RuleCard
                key={topic.id}
                title={topic.label}
                options={audienceSegments}
                value={rules[account][topic.id]}
                onChange={audience => setRule(topic.id, audience)}
                caution={cautionFor(topic.id)}
              />
            ))}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              You didn't pick any topics to watch, so there are no sharing rules to set. Go back to choose topics, or continue to review.
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, 16) + 48 }]}>
        <PrimaryButton label="Review" onPress={() => onReview(rules)} />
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
  notice: { marginTop: theme.space.lg, borderRadius: 12, backgroundColor: theme.colors.chipFill, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md },
  noticeText: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  legend: { marginTop: theme.space.md, gap: theme.space.xs, padding: theme.space.lg, borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  legendRow: { flexDirection: 'row', gap: theme.space.md },
  legendLabel: { width: 64, color: theme.colors.ink, ...theme.type.small, fontWeight: '600' },
  legendText: { flex: 1, color: theme.colors.secondaryText, ...theme.type.small },
  accountSwitch: { marginTop: theme.space.xl, gap: theme.space.sm },
  accountDescription: { paddingHorizontal: theme.space.xs, color: theme.colors.secondaryText, ...theme.type.small },
  rules: { marginTop: theme.space.xl, gap: theme.space.md },
  sectionLabel: { paddingHorizontal: theme.space.xs, color: theme.colors.muted, fontSize: 14, fontWeight: '600', lineHeight: 20 },
  empty: { marginTop: theme.space.xl, padding: theme.space.lg, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border },
  emptyText: { color: theme.colors.secondaryText, fontSize: 15, lineHeight: 22 },
  actions: { paddingHorizontal: theme.space.lg, paddingTop: theme.space.sm },
});

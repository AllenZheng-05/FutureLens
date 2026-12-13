import { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabs } from '../components/BottomTabs';
import type { Tab } from '../components/BottomTabs';
import { RiskBadge } from '../components/RiskBadge';
import { TextButton } from '../components/TextButton';
import { Toggle } from '../components/Toggle';
import { findingFilters, findingSourceId, findingSourceLine, sortFindingsByNewest } from '../data/demoFootprintFindings';
import type { FindingSourceFilter } from '../data/demoFootprintFindings';
import { activeFootprintGoalIds, findingInGoalView, groupFindingsByPriority } from '../data/footprintGoals';
import { demoScan } from '../data/demoScan';
import { findingActions, isFixedResolution, resolutionLabels } from '../data/findingActions';
import { screenSubtitles } from '../data/plainLanguage';
import { theme } from '../theme';
import type { DemoAccountId, DemoFootprintFinding, FindingFilter, FindingRisk, Resolution, ResolutionNotice } from '../types/footprint';
import type { GoalId } from '../types/lens';

type Props = {
  // Already limited to the scanned accounts plus the open web.
  findings: readonly DemoFootprintFinding[];
  // Accounts chosen for the scan, shown in the header and the From filter.
  scannedAccounts: readonly { id: DemoAccountId; handle: string }[];
  resolutions: Readonly<Record<string, Resolution>>;
  notice: ResolutionNotice | null;
  // Saved Lens goals; null means no Lens yet, so matches use the preset demo goals.
  lensGoalIds: readonly GoalId[] | null;
  availableTabs: readonly Tab[];
  onTabPress: (tab: Tab) => void;
  onChooseAccounts: () => void;
  // Runs the demo scan again with the same accounts.
  onRescan: () => void;
  onOpenFinding: (findingId: string) => void;
  onUndo: () => void;
  onShowProgress: () => void;
  onSetUpLens: () => void;
};

const risks: readonly FindingRisk[] = ['high', 'medium', 'low'];

type SortOrder = 'risk' | 'newest';

const sortOptions: readonly { id: SortOrder; label: string }[] = [
  { id: 'risk', label: 'Risk' },
  { id: 'newest', label: 'Newest' },
];

// One labeled row of single-choice chips. Show, From and Sort by each get their own
// row, so it's clear which chips belong together (DP5 fix: filters looked like one group).
function FilterRow<T extends string>({
  label, options, value, onChange,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <>
      <Text style={styles.filterLabel}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.filters}>
        {options.map(option => (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityLabel={`${label}: ${option.label}`}
            accessibilityState={{ checked: value === option.id }}
            hitSlop={{ top: 4, bottom: 4 }}
            onPress={() => onChange(option.id)}
            style={({ pressed }) => [
              styles.chip,
              value === option.id && styles.selectedChip,
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.chipLabel, value === option.id && styles.selectedChipLabel]}>{option.label}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const riskStripes: Record<FindingRisk, string> = {
  high: theme.colors.highDot,
  medium: theme.colors.mediumDot,
  low: theme.colors.lowDot,
};

function suggestedLabel(finding: DemoFootprintFinding) {
  return findingActions[finding.category].find(action => action.id === finding.suggestedAction)?.label;
}

// Titles wrap instead of truncating, and each card names its source and a suggested
// action, so items can be triaged without opening them (DP5 fixes).
function FindingCard({ finding, onPress }: { finding: DemoFootprintFinding; onPress: () => void }) {
  const sourceLine = findingSourceLine(finding);
  const suggestion = suggestedLabel(finding);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${finding.risk} risk. ${finding.title}. ${finding.reason}. ${sourceLine}.${suggestion ? ` Suggested: ${suggestion}.` : ''}`}
      accessibilityHint="Opens this item for review"
      onPress={onPress}
      style={({ pressed }) => [styles.finding, pressed && styles.pressed]}
    >
      <View accessible={false} style={[styles.stripe, { backgroundColor: riskStripes[finding.risk] }]} />
      <View style={styles.findingBody}>
        <View style={styles.findingTop}>
          <Text style={styles.findingSource}>{sourceLine}</Text>
          <RiskBadge risk={finding.risk} compact />
        </View>
        <Text style={styles.findingTitle}>{finding.title}</Text>
        <Text style={styles.findingReason}>{finding.reason}</Text>
        {suggestion && (
          <View style={styles.suggestion}>
            <Text style={styles.suggestionLabel}>Suggested: {suggestion}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

// Footprint - 5: user-provided screenshot plus previously retrieved Figma geometry.
// Footprint - 9 and 13: resolved items leave the list, with Undo and a Resolved section.
// Open items are grouped by risk (Fix first, Worth a look, Low priority) to cut clutter;
// Sort by Newest shows one list by date instead.
// Goal matching compares saved Lens goals with static fixture tags; there is no analysis.
export function FootprintResultsScreen({
  findings,
  scannedAccounts,
  resolutions,
  notice,
  lensGoalIds,
  availableTabs,
  onTabPress,
  onChooseAccounts,
  onRescan,
  onOpenFinding,
  onUndo,
  onShowProgress,
  onSetUpLens,
}: Props) {
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState<FindingFilter>('all');
  const [source, setSource] = useState<FindingSourceFilter>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('risk');
  const [matchesGoalsOnly, setMatchesGoalsOnly] = useState(true);
  const [showResolved, setShowResolved] = useState(false);
  const [showLowPriority, setShowLowPriority] = useState(false);
  const usingPresetGoals = !lensGoalIds || lensGoalIds.length === 0;
  const goalIds = activeFootprintGoalIds(lensGoalIds);
  const sourceOptions: readonly { id: FindingSourceFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    ...scannedAccounts.map(account => ({ id: account.id, label: account.handle })),
    { id: 'web', label: 'Open web' },
  ];
  // A rescan with other accounts can drop the chosen account; fall back to All.
  const activeSource = sourceOptions.some(option => option.id === source) ? source : 'all';
  const inFilters = findings.filter(finding =>
    (category === 'all' || finding.category === category)
    && (activeSource === 'all' || findingSourceId(finding) === activeSource),
  );
  const filteredFindings = inFilters.filter(finding => !matchesGoalsOnly || findingInGoalView(finding, goalIds));
  const visibleFindings = filteredFindings.filter(finding => !resolutions[finding.id]);
  const resolvedFindings = filteredFindings.filter(finding => resolutions[finding.id]);
  // Open items the goal toggle is hiding, so the list can say so (DP5 fix).
  const hiddenByGoals = inFilters.filter(finding => !resolutions[finding.id]).length - visibleFindings.length;
  const fixedCount = resolvedFindings.filter(finding => isFixedResolution(resolutions[finding.id])).length;
  const reviewedCount = resolvedFindings.length - fixedCount;
  const groups = sortOrder === 'risk'
    ? groupFindingsByPriority(visibleFindings)
    : [{ risk: 'newest' as const, title: 'Newest first', findings: sortFindingsByNewest(visibleFindings) }];
  const scannedLabel = scannedAccounts.length > 0
    ? `${scannedAccounts.map(account => account.handle).join(', ')} and the open web`
    : 'the open web';

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 48) + 14 }]}>
        <Text accessibilityRole="header" style={styles.title}>Footprint</Text>
        <Text style={styles.plainSubtitle}>{screenSubtitles.footprintResults}</Text>
        <View style={styles.scanRow}>
          <Text style={styles.scanText}>Demo · Scanned just now · {demoScan.postCount.toLocaleString('en-US')} posts ·</Text>
          <TextButton label="Rescan" accessibilityLabel="Rescan the same accounts" compact onPress={onRescan} />
        </View>
        <Text style={styles.subtitle}>From {scannedLabel}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.summary}>
          <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.sectionTitle}>
            {visibleFindings.length} {visibleFindings.length === 1 ? 'thing' : 'things'} worth a look
            {fixedCount > 0 && <Text style={styles.resolvedCount}>  · {fixedCount} fixed</Text>}
            {reviewedCount > 0 && <Text style={styles.resolvedCount}>  · {reviewedCount} reviewed</Text>}
          </Text>
          <View style={styles.summaryCounts}>
            {risks.map(risk => (
              <View key={risk} style={styles.riskCount}>
                <RiskBadge risk={risk} />
                <Text style={styles.count}>{visibleFindings.filter(finding => finding.risk === risk).length}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.legend}>
            High: could hurt your goals or safety now. Medium: easy to misread out of context. Low: worth knowing about.
          </Text>
          {Object.keys(resolutions).length > 0 && (
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Shows what a stranger can still find"
              onPress={onShowProgress}
              style={({ pressed }) => [styles.progressLink, pressed && styles.pressed]}
            >
              <Text style={styles.progressLinkLabel}>See your progress →</Text>
            </Pressable>
          )}
        </View>

        <FilterRow label="Show" options={findingFilters} value={category} onChange={setCategory} />
        <FilterRow label="From" options={sourceOptions} value={activeSource} onChange={setSource} />
        <FilterRow label="Sort by" options={sortOptions} value={sortOrder} onChange={setSortOrder} />

        {usingPresetGoals && (
          <View style={styles.lensPrompt}>
            <Text style={styles.lensPromptText}>Set up My Lens so these match your goals.</Text>
            <TextButton label="Set up My Lens" compact onPress={onSetUpLens} style={styles.lensPromptButton} />
          </View>
        )}

        <View style={styles.goalRow}>
          <View style={styles.goalText}>
            <Text style={styles.goalLabel}>Only items tied to my goals</Text>
            <Text style={styles.goalHelper}>High-risk items always show.</Text>
          </View>
          <Toggle label="Only items tied to my goals" checked={matchesGoalsOnly} onChange={setMatchesGoalsOnly} />
        </View>
        {matchesGoalsOnly && hiddenByGoals > 0 && (
          <View style={styles.hiddenNote}>
            <Text style={styles.hiddenNoteText}>
              {hiddenByGoals} lower-risk {hiddenByGoals === 1 ? 'item isn’t' : 'items aren’t'} tied to your goals.
            </Text>
            <TextButton label="Show all" compact onPress={() => setMatchesGoalsOnly(false)} style={styles.lensPromptButton} />
          </View>
        )}

        <View style={styles.findings}>
          {groups.map(group => {
            const count = group.findings.length;
            const countLabel = `${count} ${count === 1 ? 'item' : 'items'}`;
            // Low priority starts collapsed so the urgent items lead the list.
            const collapsible = group.risk === 'low';
            const expanded = !collapsible || showLowPriority;
            return (
              <View key={group.risk} style={styles.group}>
                {collapsible ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded }}
                    accessibilityLabel={`${group.title}, ${countLabel}`}
                    onPress={() => setShowLowPriority(shown => !shown)}
                    style={({ pressed }) => [styles.groupHeader, pressed && styles.pressed]}
                  >
                    <Text style={styles.groupTitle}>
                      {group.title} <Text style={styles.groupCount}>({count})</Text>
                    </Text>
                    <Text accessible={false} style={styles.chevron}>{expanded ? '⌃' : '⌄'}</Text>
                  </Pressable>
                ) : (
                  <View
                    accessible
                    accessibilityRole="header"
                    accessibilityLabel={`${group.title}, ${countLabel}`}
                    style={styles.groupHeader}
                  >
                    <Text style={styles.groupTitle}>
                      {group.title} <Text style={styles.groupCount}>({count})</Text>
                    </Text>
                  </View>
                )}
                {expanded && group.findings.map(finding => (
                  <FindingCard key={finding.id} finding={finding} onPress={() => onOpenFinding(finding.id)} />
                ))}
              </View>
            );
          })}
          {visibleFindings.length === 0 && (
            <Text accessibilityLiveRegion="polite" style={styles.empty}>
              {resolvedFindings.length > 0 ? 'Nothing left to review here.' : 'No sample findings match these filters.'}
            </Text>
          )}
        </View>

        {resolvedFindings.length > 0 && (
          <View style={styles.resolvedSection}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: showResolved }}
              accessibilityLabel={`Reviewed, ${resolvedFindings.length} ${resolvedFindings.length === 1 ? 'item' : 'items'}`}
              onPress={() => setShowResolved(shown => !shown)}
              style={({ pressed }) => [styles.resolvedHeader, pressed && styles.pressed]}
            >
              <Text style={styles.resolvedTitle}>Reviewed ({resolvedFindings.length})</Text>
              <Text accessible={false} style={styles.chevron}>{showResolved ? '⌃' : '⌄'}</Text>
            </Pressable>
            {showResolved && resolvedFindings.map(finding => {
              const resolution = resolutions[finding.id];
              const fixed = isFixedResolution(resolution);
              return (
                <View key={finding.id} style={styles.resolvedRow}>
                  <Text style={styles.resolvedRowTitle}>{finding.title}</Text>
                  <Text style={[styles.resolvedRowLabel, !fixed && styles.stillOutLabel]}>
                    {resolutionLabels[resolution]}{fixed ? '' : ' · still out there'}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        <Text style={styles.demoNote}>
          Sample findings only. {usingPresetGoals ? 'Goal matches use sample goals.' : 'Goal matches use your saved Lens.'}
        </Text>
        <Pressable accessibilityRole="button" onPress={onChooseAccounts} style={styles.chooseAccounts}>
          <Text style={styles.chooseAccountsLabel}>Manage scanned accounts</Text>
        </Pressable>
      </ScrollView>
      {notice && (
        <View accessibilityLiveRegion="polite" style={styles.notice}>
          <Text style={styles.noticeLabel}>{resolutionLabels[notice.resolution]}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Undo: ${resolutionLabels[notice.resolution]}`}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            onPress={onUndo}
            style={({ pressed }) => [styles.undo, pressed && styles.pressed]}
          >
            <Text style={styles.undoLabel}>Undo</Text>
          </Pressable>
        </View>
      )}
      <BottomTabs activeTab="Footprint" onTabPress={onTabPress} availableTabs={availableTabs} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { paddingHorizontal: theme.space.lg, paddingBottom: theme.space.md },
  title: { color: theme.colors.ink, ...theme.type.title },
  plainSubtitle: { marginTop: theme.space.xs, color: theme.colors.ink, ...theme.type.small },
  subtitle: { marginTop: theme.space.xs, color: theme.colors.ink600, ...theme.type.small },
  scanRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: theme.space.xs, marginTop: theme.space.xs },
  scanText: { color: theme.colors.ink600, ...theme.type.small },
  content: { paddingHorizontal: theme.space.lg, paddingBottom: theme.space.xl },
  summary: { paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md, borderWidth: 1, borderColor: theme.colors.accountBorder, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  sectionTitle: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  summaryCounts: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.lg, marginTop: theme.space.md },
  riskCount: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  legend: { marginTop: theme.space.sm, color: theme.colors.muted, fontSize: 12, lineHeight: 17 },
  filterLabel: { marginTop: theme.space.md, color: theme.colors.ink600, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.space.sm, marginTop: 6 },
  chip: { minHeight: 36, alignItems: 'center', justifyContent: 'center', paddingHorizontal: theme.space.md, paddingVertical: 9, backgroundColor: theme.colors.chipFill, borderRadius: theme.radius.chip },
  selectedChip: { backgroundColor: theme.colors.primary },
  chipLabel: { color: theme.colors.primary, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  selectedChipLabel: { color: theme.colors.surface },
  goalRow: { minHeight: 48, marginTop: 6, flexDirection: 'row', alignItems: 'center', gap: theme.space.md, paddingHorizontal: theme.space.lg, paddingVertical: 1, backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.accountBorder, borderRadius: theme.radius.card },
  goalText: { flex: 1, paddingVertical: theme.space.sm },
  goalLabel: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  goalHelper: { color: theme.colors.muted, fontSize: 12, lineHeight: 16 },
  hiddenNote: { marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: theme.space.sm, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.xs, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  hiddenNoteText: { flexShrink: 1, color: theme.colors.ink600, fontSize: 13, lineHeight: 18 },
  lensPrompt: { marginTop: 6, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: theme.space.sm, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.xs, borderRadius: theme.radius.card, backgroundColor: theme.colors.chipFill },
  lensPromptText: { flexShrink: 1, color: theme.colors.ink, fontSize: 13, lineHeight: 18 },
  lensPromptButton: { minHeight: 44 },
  findings: { marginTop: theme.space.xs, gap: theme.space.md },
  group: { gap: theme.space.sm },
  groupHeader: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  groupTitle: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  groupCount: { color: theme.colors.muted, fontWeight: '400' },
  finding: { minHeight: 72, flexDirection: 'row', overflow: 'hidden', borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.card, backgroundColor: theme.colors.surface },
  stripe: { width: 5 },
  findingBody: { flex: 1, minWidth: 0, gap: theme.space.xs, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md },
  findingTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: theme.space.sm },
  findingTitle: { color: theme.colors.ink, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  findingReason: { color: theme.colors.ink600, fontSize: 13, lineHeight: 18 },
  findingSource: { flexShrink: 1, color: theme.colors.accountMuted, fontSize: 12, lineHeight: 16 },
  suggestion: { alignSelf: 'flex-start', marginTop: 2, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, backgroundColor: theme.colors.chipFill },
  suggestionLabel: { color: theme.colors.primary, fontSize: 12, fontWeight: '600', lineHeight: 16 },
  progressLink: { minHeight: 44, justifyContent: 'center', marginTop: theme.space.xs },
  progressLinkLabel: { color: theme.colors.primary, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  resolvedCount: { color: theme.colors.muted, fontSize: 13, fontWeight: '400' },
  resolvedSection: { marginTop: theme.space.md, overflow: 'hidden', borderRadius: theme.radius.card, backgroundColor: theme.colors.disabledFill },
  resolvedHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: theme.space.lg },
  resolvedTitle: { color: theme.colors.ink600, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  chevron: { color: theme.colors.ink600, fontSize: 16, lineHeight: 20 },
  resolvedRow: { gap: 2, paddingHorizontal: theme.space.lg, paddingVertical: theme.space.md, borderTopWidth: 1, borderTopColor: theme.colors.border, backgroundColor: theme.colors.surface },
  resolvedRowTitle: { color: theme.colors.ink600, fontSize: 15, lineHeight: 20 },
  resolvedRowLabel: { color: theme.colors.lowText, fontSize: 13, fontWeight: '500', lineHeight: 18 },
  stillOutLabel: { color: theme.colors.mediumText },
  notice: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: theme.space.md, marginHorizontal: theme.space.lg, marginBottom: theme.space.sm, paddingHorizontal: theme.space.lg, borderRadius: 12, backgroundColor: theme.colors.ink },
  noticeLabel: { flex: 1, color: theme.colors.surface, fontSize: 15, fontWeight: '600', lineHeight: 20 },
  undo: { minHeight: 44, justifyContent: 'center' },
  undoLabel: { color: theme.colors.chipFill, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  empty: { paddingVertical: theme.space.xl, color: theme.colors.muted, fontSize: 15, lineHeight: 22, textAlign: 'center' },
  demoNote: { marginTop: theme.space.lg, color: theme.colors.muted, fontSize: 12, lineHeight: 18 },
  chooseAccounts: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: theme.space.sm },
  chooseAccountsLabel: { color: theme.colors.primary, fontSize: 13, fontWeight: '500', lineHeight: 18 },
  pressed: { opacity: 0.7 },
});

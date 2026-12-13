import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, Keyboard, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';

import type { Tab } from './src/components/BottomTabs';
import { DeleteConfirmDialog } from './src/components/DeleteConfirmDialog';
import { ContinueUnchangedDialog } from './src/components/ContinueUnchangedDialog';
import { ScanConfirmationSheet } from './src/components/ScanConfirmationSheet';
import { AccountSelectionScreen } from './src/screens/AccountSelectionScreen';
import { CheckLoadingScreen } from './src/screens/CheckLoadingScreen';
import { CheckPostScreen } from './src/screens/CheckPostScreen';
import { CheckReadingScreen } from './src/screens/CheckReadingScreen';
import { ChooseFixScreen } from './src/screens/ChooseFixScreen';
import { ReadyToShareScreen } from './src/screens/ReadyToShareScreen';
import { EditCaptionScreen } from './src/screens/EditCaptionScreen';
import { FindingDetailScreen } from './src/screens/FindingDetailScreen';
import { FootprintScreen } from './src/screens/FootprintScreen';
import { FootprintProgressScreen } from './src/screens/FootprintProgressScreen';
import { FootprintResultsScreen } from './src/screens/FootprintResultsScreen';
import { MyLensScreen } from './src/screens/MyLensScreen';
import { RequestRemovalScreen } from './src/screens/RequestRemovalScreen';
import type { SavedLensSummary } from './src/screens/MyLensScreen';
import { GoalSelectionScreen } from './src/screens/GoalSelectionScreen';
import { LensSetScreen } from './src/screens/LensSetScreen';
import { LensSummaryScreen } from './src/screens/LensSummaryScreen';
import type { LensSection } from './src/screens/LensSummaryScreen';
import { MultiSelectStepScreen } from './src/screens/MultiSelectStepScreen';
import { ScanProgressScreen } from './src/screens/ScanProgressScreen';
import { SharingRulesScreen } from './src/screens/SharingRulesScreen';
import { theme } from './src/theme';
import { demoAccounts } from './src/data/demoAccounts';
import { demoFootprintFindings, findingsForAccounts } from './src/data/demoFootprintFindings';
import { immediateResolutions, resolutionLabels } from './src/data/findingActions';
import { describeLensFocus, goalOptions } from './src/data/goalOptions';
import { defaultSharingRules, perspectiveOptions, sharingAudienceOptions, topicOptions } from './src/data/lensOptions';
import { loadSavedLens, storeSavedLens } from './src/data/lensStorage';
import { buildPostCheckResult } from './src/data/postCheckResults';
import { readerGroupName } from './src/data/readerGroups';
import type { CheckPostRequest, CheckRisk, FixKind, FixOption } from './src/types/checkPost';
import { checkRiskRank } from './src/types/checkPost';
import type { DemoAccountId, DemoScanRequest, FindingAction, Resolution, ResolutionNotice } from './src/types/footprint';
import type { GoalId, LensOption, PerspectiveId, SavedLens, SharingAudience, SharingRules, TopicId } from './src/types/lens';

type LensPage = 'intro' | 'goals' | 'perspectives' | 'topics' | 'sharing' | 'summary' | 'set';

const previousLensPage: Record<Exclude<LensPage, 'intro'>, LensPage> = {
  goals: 'intro',
  perspectives: 'goals',
  topics: 'perspectives',
  sharing: 'topics',
  summary: 'sharing',
  set: 'intro',
};

function labelsOf<T extends string>(options: readonly LensOption<T>[], ids: readonly T[]) {
  return options.filter(option => ids.includes(option.id)).map(option => option.label);
}

function audienceLabelOf(audience: SharingAudience) {
  return sharingAudienceOptions.find(option => option.id === audience)?.label ?? audience;
}

function summarizeLens(lens: SavedLens): SavedLensSummary {
  return {
    focus: describeLensFocus(lens.goalIds),
    goals: labelsOf(goalOptions, lens.goalIds),
    perspectives: labelsOf(perspectiveOptions, lens.perspectiveIds),
    topics: labelsOf(topicOptions, lens.topicIds),
    rules: topicOptions
      .filter(topic => lens.topicIds.includes(topic.id))
      .map(topic => ({
        topic: topic.label,
        publicAccount: audienceLabelOf(lens.rules.public[topic.id]),
        friendsAccount: audienceLabelOf(lens.rules.friends[topic.id]),
      })),
  };
}

// The Lens choices being set up or edited, in the same shape as a saved Lens.
function lensFromDraft(
  goalIds: readonly GoalId[],
  perspectiveIds: readonly PerspectiveId[],
  topicIds: readonly TopicId[],
  rules: SharingRules,
): SavedLens {
  return { goalIds: [...goalIds], perspectiveIds: [...perspectiveIds], topicIds: [...topicIds], rules };
}

const availableTabs: readonly Tab[] = ['Check', 'My Lens', 'Footprint'];

type FootprintPage = 'intro' | 'accounts' | 'scan' | 'results' | 'detail' | 'edit' | 'removal' | 'progress';

// Pages reached after a scan. Returning to the Footprint tab keeps the user on these.
const footprintReviewPages: readonly FootprintPage[] = ['results', 'detail', 'edit', 'removal', 'progress'];

type CheckPage = 'composer' | 'checking' | 'reading' | 'rewrite' | 'context' | 'ready';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('Check');
  const [checkPage, setCheckPage] = useState<CheckPage>('composer');
  // The draft that was checked, shown on the reading page with its preset analysis.
  const [checkRequest, setCheckRequest] = useState<CheckPostRequest | null>(null);
  // The post the user settled on (maybe rewritten or with context), shown on Ready to share.
  const [finalPost, setFinalPost] = useState<CheckPostRequest | null>(null);
  // Restore my original on Ready to share: shows the checked wording in place of the fix.
  const [restoredOriginal, setRestoredOriginal] = useState(false);
  // Snapshot of the saved Lens taken at check time, so results stay stable
  // while reviewing even if the Lens is edited on another tab.
  const [checkLens, setCheckLens] = useState<SavedLens | null>(null);
  // Seed for a composer remount, e.g. when a rewrite from the results replaces the draft.
  const [composerSeed, setComposerSeed] = useState<CheckPostRequest | null>(null);
  const [composerKey, setComposerKey] = useState(0);
  // Confirms Continue without changes when some readers could misread the unchanged draft.
  const [showContinueConfirm, setShowContinueConfirm] = useState(false);
  const [lensPage, setLensPage] = useState<LensPage>('intro');
  const [lensGoalIds, setLensGoalIds] = useState<readonly GoalId[]>([]);
  const [lensPerspectiveIds, setLensPerspectiveIds] = useState<readonly PerspectiveId[]>([]);
  const [lensTopicIds, setLensTopicIds] = useState<readonly TopicId[]>([]);
  const [lensRules, setLensRules] = useState<SharingRules>(defaultSharingRules);
  // Set while a step is opened from a summary card's Edit: Next saves and returns, Back cancels.
  const [editingLens, setEditingLens] = useState(false);
  // Bumped on Edit so the step pages remount from the saved choices, dropping unsaved changes.
  const [lensEditCount, setLensEditCount] = useState(0);
  // The last Lens saved from the summary; drafts above can differ until saved again.
  const [savedLens, setSavedLens] = useState<SavedLens | null>(null);
  // Confirmation on the My Lens tab after saving an edited Lens (L7).
  const [lensNotice, setLensNotice] = useState<string | null>(null);
  // Set once the Lens is saved in this session, so a slow load from the phone
  // never overwrites what the user just saved.
  const lensSavedThisSession = useRef(false);
  const [footprintPage, setFootprintPage] = useState<FootprintPage>('intro');
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  // How each reviewed finding was handled, for this session only. Nothing is posted or deleted.
  const [resolutions, setResolutions] = useState<Readonly<Record<string, Resolution>>>({});
  // The latest resolution, shown on the results list with Undo.
  const [resolutionNotice, setResolutionNotice] = useState<ResolutionNotice | null>(null);
  const [scanAccountIds, setScanAccountIds] = useState<readonly DemoAccountId[]>([]);
  const [showScanConfirmation, setShowScanConfirmation] = useState(false);
  // After the first confirmed scan, rescans skip the explainer sheet (DP5 fix).
  const [scanConfirmed, setScanConfirmed] = useState(false);
  const showingFootprint = activeTab === 'Footprint' && footprintPage === 'intro';
  const showingAccounts = activeTab === 'Footprint' && footprintPage === 'accounts';
  const showingScan = activeTab === 'Footprint' && footprintPage === 'scan';
  const showingResults = activeTab === 'Footprint' && footprintPage === 'results';
  const showingFindingDetail = activeTab === 'Footprint' && footprintPage === 'detail';
  const showingEditCaption = activeTab === 'Footprint' && footprintPage === 'edit';
  const showingRequestRemoval = activeTab === 'Footprint' && footprintPage === 'removal';
  const showingProgress = activeTab === 'Footprint' && footprintPage === 'progress';
  const selectedFinding = demoFootprintFindings.find(finding => finding.id === selectedFindingId);
  // Results only include findings from the scanned accounts (plus the open web).
  const scannedFindings = findingsForAccounts(scanAccountIds);
  const scannedAccounts = demoAccounts
    .filter(account => scanAccountIds.includes(account.id))
    .map(account => ({ id: account.id, handle: account.subtitle }));
  // True when a saved Lens exists and the choices opened from Edit differ from it (L7).
  // Compared by value; IDs keep option order, so equal choices serialize the same.
  const hasUnsavedLensChanges = savedLens !== null
    && JSON.stringify(lensFromDraft(lensGoalIds, lensPerspectiveIds, lensTopicIds, lensRules)) !== JSON.stringify(savedLens);
  const showingMyLens = activeTab === 'My Lens' && lensPage === 'intro';
  const showingGoals = activeTab === 'My Lens' && lensPage === 'goals';
  const showingPerspectives = activeTab === 'My Lens' && lensPage === 'perspectives';
  const showingTopics = activeTab === 'My Lens' && lensPage === 'topics';
  const showingSharing = activeTab === 'My Lens' && lensPage === 'sharing';
  const showingSummary = activeTab === 'My Lens' && lensPage === 'summary';
  const showingLensSet = activeTab === 'My Lens' && lensPage === 'set';
  const showingCheckLoading = activeTab === 'Check' && checkPage === 'checking';
  const showingCheckReading = activeTab === 'Check' && checkPage === 'reading';
  const showingChooseRewrite = activeTab === 'Check' && checkPage === 'rewrite';
  const showingChooseContext = activeTab === 'Check' && checkPage === 'context';
  const showingReadyToShare = activeTab === 'Check' && checkPage === 'ready';
  const showingComposer = activeTab === 'Check' && checkPage === 'composer';
  const checkResult = checkRequest ? buildPostCheckResult(checkRequest, checkLens) : null;
  // True when the private-share fix moved the post to a smaller audience.
  const audienceChanged = finalPost !== null && checkRequest !== null
    && finalPost.audience !== checkRequest.audience;
  // True when a rewrite or context changed the words of the checked draft.
  const wordingChanged = finalPost !== null && checkRequest !== null
    && finalPost.draft !== checkRequest.draft;
  // The Lens rule check re-run for the audience being shared with. Uses the
  // checked draft (its topic doesn't change with a rewrite) and the Lens
  // snapshot from check time, so the warning stays when a fix doesn't satisfy
  // the rule, e.g. a Private rule after the Friends fix.
  const shareLensNote = finalPost && checkRequest
    ? buildPostCheckResult({ ...checkRequest, audience: finalPost.audience }, checkLens).lensNote
    : undefined;
  // True when the Lens was saved again after this check ran (C16). Compared by
  // value: each save creates a new object even when nothing changed.
  const lensChanged = checkRequest !== null
    && JSON.stringify(checkLens) !== JSON.stringify(savedLens);
  // What Ready to share shows, copies and hands back to the composer.
  const sharedPost = finalPost && checkRequest && restoredOriginal && wordingChanged
    ? { ...finalPost, draft: checkRequest.draft }
    : finalPost;
  // The worst reader concern on the checked draft, for the fix comparison.
  const originalRisk: CheckRisk = checkResult
    ? checkResult.readers.reduce<CheckRisk>(
        (worst, reader) => (checkRiskRank[reader.risk] > checkRiskRank[worst] ? reader.risk : worst),
        'low',
      )
    : 'low';
  // Readers rated medium or high, named in the Continue without changes dialog.
  const concernNames = checkResult
    ? [...checkResult.readers]
        .filter(reader => reader.risk !== 'low')
        .sort((a, b) => checkRiskRank[b.risk] - checkRiskRank[a.risk])
        .map(readerGroupName)
    : [];

  function changeTab(tab: Tab) {
    if (!availableTabs.includes(tab)) return;
    Keyboard.dismiss();
    setShowScanConfirmation(false);
    setShowDeleteConfirm(false);
    setShowContinueConfirm(false);
    if (tab === 'Footprint' && !footprintReviewPages.includes(footprintPage)) setFootprintPage('intro');
    setActiveTab(tab);
  }

  // Runs the demo check: a brief loading page, then the reading page shows the
  // preset analysis for this draft, focused through the Lens saved at this moment.
  function runCheck(request: CheckPostRequest) {
    setCheckRequest(request);
    setCheckLens(savedLens);
    setFinalPost(null);
    setRestoredOriginal(false);
    setCheckPage('checking');
  }

  // Continue without changes asks first when any reader could take the draft the wrong way.
  function requestContinueUnchanged() {
    if (concernNames.length > 0) {
      setShowContinueConfirm(true);
    } else {
      continueUnchanged();
    }
  }

  function continueUnchanged() {
    setShowContinueConfirm(false);
    if (!checkRequest) return;
    setFinalPost({ ...checkRequest });
    setCheckPage('ready');
  }

  // Route the picked fix: rewrite/context go to a chooser, private share applies
  // the smaller audience right away and goes straight to Ready to share.
  function chooseCheckFix(kind: FixKind) {
    if (!checkRequest || !checkResult) return;
    if (kind === 'rewrite') {
      setCheckPage('rewrite');
      return;
    }
    if (kind === 'context') {
      setCheckPage('context');
      return;
    }
    if (kind === 'edit') {
      editDraftMyself();
      return;
    }
    setFinalPost({ ...checkRequest, audience: 'Friends' });
    setCheckPage('ready');
  }

  // Edit it myself: back to the composer holding the checked draft (same
  // platform and audience), so the user rewords it and checks again.
  function editDraftMyself() {
    if (!checkRequest) return;
    setComposerSeed(checkRequest);
    setComposerKey(count => count + 1);
    setFinalPost(null);
    setCheckRequest(null);
    setCheckLens(null);
    setCheckPage('composer');
  }

  function useFixOption(option: FixOption) {
    if (!checkRequest) return;
    setFinalPost({ ...checkRequest, draft: option.text });
    setRestoredOriginal(false);
    setCheckPage('ready');
  }

  // Done: back to the composer seeded with the settled post, ready to re-check.
  function doneSharing() {
    if (sharedPost) {
      setComposerSeed(sharedPost);
      setComposerKey(count => count + 1);
    }
    setFinalPost(null);
    setCheckRequest(null);
    setCheckLens(null);
    setCheckPage('composer');
  }

  function backFromReady() {
    setFinalPost(null);
    setRestoredOriginal(false);
    setCheckPage('reading');
  }

  function confirmSelectedAccounts(accountIds: readonly DemoAccountId[]) {
    if (accountIds.length === 0) return;
    if (scanConfirmed) {
      startDemoScan({ accountIds, access: 'read-only' });
      return;
    }
    setScanAccountIds([...accountIds]);
    setShowScanConfirmation(true);
  }

  function startDemoScan(request: DemoScanRequest) {
    if (request.accountIds.length === 0) return;
    setShowScanConfirmation(false);
    setScanConfirmed(true);
    setScanAccountIds([...request.accountIds]);
    setFootprintPage('scan');
  }

  function openFinding(findingId: string) {
    setSelectedFindingId(findingId);
    setResolutionNotice(null);
    setFootprintPage('detail');
  }

  // Marks the open finding as handled and returns to the results list with Undo.
  function resolveSelectedFinding(resolution: Resolution) {
    if (!selectedFindingId) return;
    const findingId = selectedFindingId;
    setResolutions(current => ({ ...current, [findingId]: resolution }));
    setResolutionNotice({ findingId, resolution });
    setShowDeleteConfirm(false);
    setFootprintPage('results');
    // The results page's live region covers Android; iOS needs an explicit announcement.
    AccessibilityInfo.announceForAccessibility(`${resolutionLabels[resolution]}. Undo is available.`);
  }

  function undoResolution() {
    if (!resolutionNotice) return;
    const { findingId } = resolutionNotice;
    setResolutions(current => {
      const { [findingId]: _undone, ...rest } = current;
      return rest;
    });
    setResolutionNotice(null);
    AccessibilityInfo.announceForAccessibility('Undone. The item is back in the list.');
  }

  function leaveResultsForAccounts() {
    setResolutionNotice(null);
    setFootprintPage('accounts');
  }

  function chooseFindingAction(action: FindingAction) {
    if (action === 'delete') {
      setShowDeleteConfirm(true);
      return;
    }
    if (action === 'edit') {
      setFootprintPage('edit');
      return;
    }
    if (action === 'request-removal' || action === 'ask-removal') {
      setFootprintPage('removal');
      return;
    }
    const resolution = immediateResolutions[action];
    if (resolution) resolveSelectedFinding(resolution);
  }

  // After a step: go on to the next one, or back to the summary when editing.
  function advanceLens(next: LensPage) {
    if (editingLens) {
      setEditingLens(false);
      setLensPage('summary');
    } else {
      setLensPage(next);
    }
  }

  function lensBack() {
    if (lensPage === 'intro') return;
    if (editingLens && lensPage !== 'summary') {
      setEditingLens(false);
      setLensPage('summary');
    } else if (lensPage === 'summary' && savedLens) {
      // Once saved, the summary is opened from the My Lens tab, so back returns there.
      setLensPage('intro');
    } else {
      setLensPage(previousLensPage[lensPage]);
    }
  }

  function continueFromGoals(goalIds: readonly GoalId[]) {
    setLensGoalIds([...goalIds]);
    advanceLens('perspectives');
  }

  // Skip for now moves on with nothing chosen, like Steps 2 and 3; header Back
  // is the way out of setup (L2).
  function skipGoals() {
    continueFromGoals([]);
  }

  function continueFromPerspectives(perspectiveIds: readonly PerspectiveId[]) {
    setLensPerspectiveIds([...perspectiveIds]);
    advanceLens('topics');
  }

  function continueFromTopics(topicIds: readonly TopicId[]) {
    setLensTopicIds([...topicIds]);
    advanceLens('sharing');
  }

  function reviewLens(rules: SharingRules) {
    setLensRules(rules);
    setEditingLens(false);
    setLensPage('summary');
  }

  function editLensSection(section: LensSection) {
    setLensEditCount(count => count + 1);
    setEditingLens(true);
    setLensPage(section);
  }

  // Restores the draft choices from a saved Lens, e.g. after loading or Discard.
  function applyLensToDraft(lens: SavedLens) {
    setLensGoalIds(lens.goalIds);
    setLensPerspectiveIds(lens.perspectiveIds);
    setLensTopicIds(lens.topicIds);
    setLensRules(lens.rules);
    // Remount the step pages so they start from these choices.
    setLensEditCount(count => count + 1);
  }

  // The first save opens "Your Lens is set"; later saves return to the My Lens
  // tab with a "Lens saved" confirmation (L7). Either way the Lens is written
  // to the phone so it survives a restart (L1).
  function saveLens() {
    const lens = lensFromDraft(lensGoalIds, lensPerspectiveIds, lensTopicIds, lensRules);
    const firstSave = savedLens === null;
    lensSavedThisSession.current = true;
    setSavedLens(lens);
    setEditingLens(false);
    if (firstSave) {
      setLensNotice(null);
      setLensPage('set');
    } else {
      setLensNotice('Lens saved');
      setLensPage('intro');
    }
    storeSavedLens(lens).then(stored => {
      if (!stored) setLensNotice('Lens saved for now. This phone couldn’t keep it after a restart.');
    });
  }

  // Discard on the summary: back to the saved Lens, dropping unsaved edits (L7).
  function discardLensChanges() {
    if (!savedLens) return;
    applyLensToDraft(savedLens);
    setEditingLens(false);
    setLensPage('intro');
    setLensNotice('Changes discarded');
  }

  // L1: load the Lens saved on this phone, once, when the app starts.
  useEffect(() => {
    let cancelled = false;
    loadSavedLens().then(lens => {
      if (cancelled || !lens || lensSavedThisSession.current) return;
      setSavedLens(lens);
      applyLensToDraft(lens);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  function openSavedLens() {
    setEditingLens(false);
    setLensPage('summary');
  }

  function tryLensOnDraft() {
    setLensPage('intro');
    setCheckPage('composer');
    changeTab('Check');
  }

  useEffect(() => {
    if (activeTab === 'Check' && checkPage === 'composer') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showScanConfirmation) {
        setShowScanConfirmation(false);
      } else if (showDeleteConfirm) {
        setShowDeleteConfirm(false);
      } else if (showContinueConfirm) {
        setShowContinueConfirm(false);
      } else if (activeTab === 'Check' && (checkPage === 'checking' || checkPage === 'reading')) {
        setCheckPage('composer');
      } else if (activeTab === 'Check' && (checkPage === 'rewrite' || checkPage === 'context')) {
        setCheckPage('reading');
      } else if (activeTab === 'Check' && checkPage === 'ready') {
        backFromReady();
      } else if (activeTab === 'My Lens' && lensPage !== 'intro') {
        lensBack();
      } else if (activeTab === 'Footprint' && (footprintPage === 'edit' || footprintPage === 'removal')) {
        setFootprintPage('detail');
      } else if (activeTab === 'Footprint' && (footprintPage === 'detail' || footprintPage === 'progress')) {
        setFootprintPage('results');
      } else if (activeTab === 'Footprint' && (footprintPage === 'scan' || footprintPage === 'results')) {
        leaveResultsForAccounts();
      } else if (activeTab === 'Footprint' && footprintPage === 'accounts') {
        setFootprintPage('intro');
      } else {
        setActiveTab('Check');
      }
      return true;
    });
    return () => subscription.remove();
  }, [activeTab, checkPage, lensPage, editingLens, savedLens, footprintPage, showScanConfirmation, showDeleteConfirm, showContinueConfirm]);

  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <View style={styles.app}>
        {/* Keep pages mounted so switching tabs preserves the draft and choices. */}
        <View
          style={[styles.page, (!showingComposer) && styles.hidden]}
          accessibilityElementsHidden={!showingComposer}
          importantForAccessibility={showingComposer ? 'auto' : 'no-hide-descendants'}
        >
          <CheckPostScreen
            key={`composer-${composerKey}`}
            onCheck={runCheck}
            initialRequest={composerSeed ?? undefined}
            onTabPress={changeTab}
            availableTabs={availableTabs}
          />
        </View>
        <View
          style={[styles.page, !showingCheckLoading && styles.hidden]}
          accessibilityElementsHidden={!showingCheckLoading}
          importantForAccessibility={showingCheckLoading ? 'auto' : 'no-hide-descendants'}
        >
          <CheckLoadingScreen
            active={showingCheckLoading}
            readerCount={checkResult?.readers.length ?? 0}
            onCancel={() => setCheckPage('composer')}
            onDone={() => setCheckPage('reading')}
          />
        </View>
        <View
          style={[styles.page, !showingCheckReading && styles.hidden]}
          accessibilityElementsHidden={!showingCheckReading}
          importantForAccessibility={showingCheckReading ? 'auto' : 'no-hide-descendants'}
        >
          {checkRequest && checkResult && (
            <CheckReadingScreen
              request={checkRequest}
              result={checkResult}
              lensNote={checkResult.lensNote}
              privateHint={checkResult.privateHint}
              onBack={() => setCheckPage('composer')}
              onContinueUnchanged={requestContinueUnchanged}
              onChooseFix={chooseCheckFix}
              lensChanged={lensChanged}
              onCheckAgain={() => runCheck(checkRequest)}
            />
          )}
        </View>
        <View
          style={[styles.page, !showingChooseRewrite && styles.hidden]}
          accessibilityElementsHidden={!showingChooseRewrite}
          importantForAccessibility={showingChooseRewrite ? 'auto' : 'no-hide-descendants'}
        >
          {checkResult && (
            <ChooseFixScreen
              mode="rewrite"
              options={checkResult.rewrites}
              originalDraft={checkRequest?.draft ?? ''}
              originalRisk={originalRisk}
              onBack={() => setCheckPage('reading')}
              onUse={useFixOption}
            />
          )}
        </View>
        <View
          style={[styles.page, !showingChooseContext && styles.hidden]}
          accessibilityElementsHidden={!showingChooseContext}
          importantForAccessibility={showingChooseContext ? 'auto' : 'no-hide-descendants'}
        >
          {checkResult && (
            <ChooseFixScreen
              mode="context"
              options={checkResult.contexts}
              originalDraft={checkRequest?.draft ?? ''}
              originalRisk={originalRisk}
              onBack={() => setCheckPage('reading')}
              onUse={useFixOption}
            />
          )}
        </View>
        <View
          style={[styles.page, !showingReadyToShare && styles.hidden]}
          accessibilityElementsHidden={!showingReadyToShare}
          importantForAccessibility={showingReadyToShare ? 'auto' : 'no-hide-descendants'}
        >
          {sharedPost && (
            <ReadyToShareScreen
              post={sharedPost}
              audienceChanged={audienceChanged}
              originalAudience={checkRequest?.audience ?? sharedPost.audience}
              lensNote={shareLensNote}
              canRestore={wordingChanged}
              restored={restoredOriginal}
              onToggleOriginal={() => setRestoredOriginal(value => !value)}
              onBack={backFromReady}
              onDone={doneSharing}
            />
          )}
        </View>
        <View
          style={[styles.page, !showingScan && styles.hidden]}
          accessibilityElementsHidden={!showingScan}
          importantForAccessibility={showingScan ? 'auto' : 'no-hide-descendants'}
        >
          <ScanProgressScreen
            active={showingScan}
            accountCount={scanAccountIds.length}
            onCancel={() => setFootprintPage('accounts')}
            onViewResults={() => setFootprintPage('results')}
          />
        </View>
        <View
          style={[styles.page, !showingResults && styles.hidden]}
          accessibilityElementsHidden={!showingResults}
          importantForAccessibility={showingResults ? 'auto' : 'no-hide-descendants'}
        >
          <FootprintResultsScreen
            findings={scannedFindings}
            scannedAccounts={scannedAccounts}
            resolutions={resolutions}
            notice={resolutionNotice}
            lensGoalIds={savedLens?.goalIds ?? null}
            availableTabs={availableTabs}
            onTabPress={changeTab}
            onChooseAccounts={leaveResultsForAccounts}
            onRescan={() => {
              setResolutionNotice(null);
              startDemoScan({ accountIds: scanAccountIds, access: 'read-only' });
            }}
            onOpenFinding={openFinding}
            onUndo={undoResolution}
            onShowProgress={() => {
              setResolutionNotice(null);
              setFootprintPage('progress');
            }}
            onSetUpLens={() => changeTab('My Lens')}
          />
        </View>
        <View
          style={[styles.page, !showingFindingDetail && styles.hidden]}
          accessibilityElementsHidden={!showingFindingDetail}
          importantForAccessibility={showingFindingDetail ? 'auto' : 'no-hide-descendants'}
        >
          <FindingDetailScreen
            finding={selectedFinding}
            lensGoalIds={savedLens?.goalIds ?? null}
            onBack={() => setFootprintPage('results')}
            onChooseAction={chooseFindingAction}
            onDismiss={() => resolveSelectedFinding('dismissed')}
          />
        </View>
        <View
          style={[styles.page, !showingEditCaption && styles.hidden]}
          accessibilityElementsHidden={!showingEditCaption}
          importantForAccessibility={showingEditCaption ? 'auto' : 'no-hide-descendants'}
        >
          <EditCaptionScreen
            // Remount per finding so the field starts from that post's text.
            key={`edit-${selectedFindingId}`}
            finding={selectedFinding}
            onBack={() => setFootprintPage('detail')}
            onSave={() => resolveSelectedFinding('edited')}
          />
        </View>
        <View
          style={[styles.page, !showingRequestRemoval && styles.hidden]}
          accessibilityElementsHidden={!showingRequestRemoval}
          importantForAccessibility={showingRequestRemoval ? 'auto' : 'no-hide-descendants'}
        >
          <RequestRemovalScreen
            // Remount per listing so the form starts from the default reason and message.
            key={`removal-${selectedFindingId}`}
            finding={selectedFinding}
            onBack={() => setFootprintPage('detail')}
            onSend={() => resolveSelectedFinding('removal-requested')}
          />
        </View>
        <View
          style={[styles.page, !showingProgress && styles.hidden]}
          accessibilityElementsHidden={!showingProgress}
          importantForAccessibility={showingProgress ? 'auto' : 'no-hide-descendants'}
        >
          <FootprintProgressScreen
            findings={scannedFindings}
            resolutions={resolutions}
            lensGoalIds={savedLens?.goalIds ?? null}
            onBack={() => setFootprintPage('results')}
            onDone={() => setFootprintPage('results')}
            onBackToCheck={() => {
              setFootprintPage('results');
              changeTab('Check');
            }}
          />
        </View>
        <View
          style={[styles.page, !showingMyLens && styles.hidden]}
          accessibilityElementsHidden={!showingMyLens}
          importantForAccessibility={showingMyLens ? 'auto' : 'no-hide-descendants'}
        >
          <MyLensScreen
            savedLens={savedLens ? summarizeLens(savedLens) : undefined}
            hasUnsavedChanges={hasUnsavedLensChanges}
            notice={lensNotice ?? undefined}
            onDismissNotice={() => setLensNotice(null)}
            onStartSetup={() => setLensPage('goals')}
            onEditLens={openSavedLens}
            onTabPress={changeTab}
            availableTabs={availableTabs}
          />
        </View>
        <View
          style={[styles.page, !showingGoals && styles.hidden]}
          accessibilityElementsHidden={!showingGoals}
          importantForAccessibility={showingGoals ? 'auto' : 'no-hide-descendants'}
        >
          <GoalSelectionScreen
            key={`goals-${lensEditCount}`}
            initialIds={lensGoalIds}
            backLabel={editingLens ? 'Cancel and return to Your Lens' : undefined}
            onBack={lensBack}
            onSkip={skipGoals}
            onContinue={continueFromGoals}
          />
        </View>
        <View
          style={[styles.page, !showingPerspectives && styles.hidden]}
          accessibilityElementsHidden={!showingPerspectives}
          importantForAccessibility={showingPerspectives ? 'auto' : 'no-hide-descendants'}
        >
          <MultiSelectStepScreen
            key={`perspectives-${lensEditCount}`}
            step={2}
            totalSteps={4}
            title="Whose eyes worry you most?"
            subtitle="Checks read your posts through these people’s eyes."
            options={perspectiveOptions}
            initialIds={lensPerspectiveIds}
            backLabel={editingLens ? 'Cancel and return to Your Lens' : 'Back to goals'}
            skipLabel="Skip perspective selection for now"
            onBack={lensBack}
            onSkip={() => continueFromPerspectives([])}
            onContinue={continueFromPerspectives}
          />
        </View>
        <View
          style={[styles.page, !showingTopics && styles.hidden]}
          accessibilityElementsHidden={!showingTopics}
          importantForAccessibility={showingTopics ? 'auto' : 'no-hide-descendants'}
        >
          <MultiSelectStepScreen
            key={`topics-${lensEditCount}`}
            step={3}
            totalSteps={4}
            title="What should Lens watch for?"
            subtitle="Lens flags posts about these topics."
            options={topicOptions}
            initialIds={lensTopicIds}
            backLabel={editingLens ? 'Cancel and return to Your Lens' : 'Back to perspectives'}
            skipLabel="Skip topic selection for now"
            onBack={lensBack}
            onSkip={() => continueFromTopics([])}
            onContinue={continueFromTopics}
          />
        </View>
        <View
          style={[styles.page, !showingSharing && styles.hidden]}
          accessibilityElementsHidden={!showingSharing}
          importantForAccessibility={showingSharing ? 'auto' : 'no-hide-descendants'}
        >
          <SharingRulesScreen
            key={`sharing-${lensEditCount}`}
            topicIds={lensTopicIds}
            initialRules={lensRules}
            backLabel={editingLens ? 'Cancel and return to Your Lens' : undefined}
            onBack={lensBack}
            onReview={reviewLens}
          />
        </View>
        <View
          style={[styles.page, !showingSummary && styles.hidden]}
          accessibilityElementsHidden={!showingSummary}
          importantForAccessibility={showingSummary ? 'auto' : 'no-hide-descendants'}
        >
          <LensSummaryScreen
            goalIds={lensGoalIds}
            perspectiveIds={lensPerspectiveIds}
            topicIds={lensTopicIds}
            rules={lensRules}
            hasUnsavedChanges={hasUnsavedLensChanges}
            backLabel={savedLens ? 'Back to My Lens' : 'Back to sharing rules'}
            onDiscard={discardLensChanges}
            onBack={lensBack}
            onEdit={editLensSection}
            onSave={saveLens}
          />
        </View>
        <View
          style={[styles.page, !showingLensSet && styles.hidden]}
          accessibilityElementsHidden={!showingLensSet}
          importantForAccessibility={showingLensSet ? 'auto' : 'no-hide-descendants'}
        >
          <LensSetScreen
            focus={describeLensFocus(savedLens?.goalIds ?? [])}
            onDone={() => setLensPage('intro')}
            onTryDraft={tryLensOnDraft}
          />
        </View>
        <View
          style={[styles.page, !showingFootprint && styles.hidden]}
          accessibilityElementsHidden={!showingFootprint}
          importantForAccessibility={showingFootprint ? 'auto' : 'no-hide-descendants'}
        >
          <FootprintScreen
            onConnectAccounts={() => setFootprintPage('accounts')}
            onTabPress={changeTab}
            availableTabs={availableTabs}
          />
        </View>
        <View
          style={[styles.page, !showingAccounts && styles.hidden]}
          accessibilityElementsHidden={!showingAccounts}
          importantForAccessibility={showingAccounts ? 'auto' : 'no-hide-descendants'}
        >
          <AccountSelectionScreen
            onBack={() => setFootprintPage('intro')}
            onContinue={confirmSelectedAccounts}
          />
        </View>
      </View>
      <ScanConfirmationSheet
        visible={showScanConfirmation}
        accountIds={scanAccountIds}
        onCancel={() => setShowScanConfirmation(false)}
        onAllow={startDemoScan}
      />
      <ContinueUnchangedDialog
        visible={showContinueConfirm && showingCheckReading}
        concernNames={concernNames}
        onCancel={() => setShowContinueConfirm(false)}
        onContinueUnchanged={continueUnchanged}
      />
      <DeleteConfirmDialog
        visible={showDeleteConfirm && showingFindingDetail}
        onCancel={() => setShowDeleteConfirm(false)}
        onDelete={() => resolveSelectedFinding('deleted')}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: theme.colors.background },
  page: { flex: 1 },
  hidden: { display: 'none' },
});

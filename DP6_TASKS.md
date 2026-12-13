# DP6 task list — Team 21 (Future Lens)

**Demo:** Thu Dec 10, 11:15 AM – 12:50 PM, ECSS 2.412 (8-minute slot)
**Submission:** Sun Dec 13, 11:59 PM CT. One zip: Source, ReadMe and Team PDFs + the .pptx deck.
**Individual:** everyone submits their own DP6 peer evaluation form by Dec 13 (1-point deduction if late or missing).

These items come from the 16 DP5 peer evaluations (`Team_21.pdf`). Every finding is either fixed or justified in the report, as DP6 requires. The names in brackets are the evaluators who raised the item; we cite them in the slide table.

## Dates

| When | What |
| --- | --- |
| **Wed Dec 9, night** | All **P0** items merged to `main`; full run-through on the demo phone |
| **Thu Dec 10** | Live demo |
| **Fri Dec 11** | All **P1** items merged |
| **Sat Dec 12** | Code freeze; fresh screenshots; deck and docs finished |
| **Sun Dec 13** | Zip submitted; peer evaluations submitted |

## Owners (proposed, based on who built what in DP4; reply in the group chat to swap)

| Area | Owner |
| --- | --- |
| Check a post — composer, check logic, results (C1–C8, C18) | Nicholas |
| Check a post — fix flow, dialogs, Ready to share (C9–C17) | Ram |
| My Lens (L items) | Adarsh |
| Footprint (F items) | Allen |
| App-wide (G items) + visual polish | Santosh |
| Phone QA, screenshots, Team document | Ram |
| Deck, ReadMe and Source documents, demo script | Allen |

How we work: one branch per area (`dp6-check-composer`, `dp6-check-fixes`, …), open a PR, and merge with a merge commit (not squash) so everyone's commits count. Before opening a PR, run `npm run typecheck`. If an item won't make it, tell Allen so we can write the justification for the report.

---

## App-wide — Santosh

| ID | Pri | Problem [evaluators] | Fix |
| --- | --- | --- | --- |
| G1 | P0 | Tab icons are plain shapes [Ihsan, Brandon] | Real icons with a clear active state. `@expo/vector-icons` is **not** installed yet: run `npx expo install @expo/vector-icons` and tell Allen the version for the Source document |
| G2 | P0 | "Lens", "Footprint", "Perspectives", "Watching for" are jargon [Ihsan, Aryan, Brandon, Zion, Thien, Violet] | Add a plain-language subtitle under each screen title; coordinate wording with Adarsh (L) and Allen (F) |
| G3 | P1 | Next/Continue and Back/Cancel used inconsistently [Thien, Aryan] | Forward = **Next** (last step **Review**), leave a flow = **Back**, close a sheet = **Cancel** |
| G4 | P0 | Risk shown by color alone [Sohan, Bhavya, Violet] | Text label (High / Medium / Low) next to every risk color. Allen covers the Footprint list (F2) |
| P1 | P1 | Visual polish | Move hard-coded colors in screens into `theme.ts`, use one type scale, keep card and header styles consistent, check contrast and 44-pt touch targets |

## Check a post: composer, check logic and results — Nicholas

*C1–C8, C18. Scope: everything up to and including the reading/results page — draft input, samples, the check itself, and how readers and risk are explained.*

| ID | Pri | Problem [evaluators] | Fix |
| --- | --- | --- | --- |
| C1 | P0 | A sample replaces the draft without warning [Aalvee, Hoa, Cristina] | Confirm before replacing a non-empty draft, plus an Undo snackbar |
| C2 | P1 | Clear wipes the draft with no undo [Brandon] | Same Undo snackbar |
| C3 | P0 | Disabled "Check with Lens" button isn't explained [Ihsan, Brandon] | Helper text: "Write or paste a post above to check it" |
| C4 | P1 | Samples crowd out the draft and are cut off by the button [Ihsan, Brandon] | Compact sample chips, more bottom padding, taller draft box |
| C5 | P0 | "Other" platform has no text field; platform effect unexplained; audience names don't match platform [Divya, Willie, Brandon] | Text field for Other (Check disabled until filled) + one helper line. Per-platform audience names are P1 |
| C6 | P1 | Reader groups and risk ratings aren't explained; feedback is generic [Alexa, Cristina, Isaac] | One-line description per reader, a "Why this rating" line, and highlighted flagged words for the samples |
| C7 | P1 | Lens topics (e.g. location) aren't detected in custom drafts; too hard-coded [Darren] | Keyword check per Lens topic for custom drafts; add a third sample (location) |
| C8 | P1 | Changing the audience doesn't change the results [Darren] | Lower generic risk for Friends and Private audiences; show the audience on the results |
| C18 | — | Can't check images [Divya] | **Justify:** out of scope for a text-only prototype |

**C5 warning:** the platform-specific audience names are display labels only. The stored audience stays Public / Friends / Work, and the Lens rule check uses that stored value; "Work" keeps the same label on every platform. Any other screen that shows the audience (C17 on Ready to share, app-wide copy) must use `audienceLabel()` and `platformLabel()` from `src/data/checkLabels.ts`, or it will disagree with the composer (for example "Connections" vs "Friends").

## Check a post: fix flow and Ready to share — Ram

*C9–C17. Scope: everything after the reading page — the fix sheet, rewrite/context choosers, dialogs, and Ready to share.*

| ID | Pri | Problem [evaluators] | Fix |
| --- | --- | --- | --- |
| C9 | P0 | No way to edit the post yourself [Cristina, Isaac, Bhavya] | Add an **Edit it myself** fix option that returns to the composer |
| C10 | P0 | A rewrite replaces the original with no compare or undo [Ihsan] | Show the original once above the options; **Restore my original** on Ready to share |
| C11 | P1 | Add-context cards repeat the whole draft [Sohan] | Show only the added ending on each card |
| C12 | P0 | "Post anyway" sounds like it publishes [Alexa, Willie, Cristina] | Rename to **Continue without changes**; Ready to share says Future Lens doesn't post for you |
| C13 | P1 | "Post anyway" placement is inconsistent [Thien] | Make it a secondary button directly above "Fix this post" |
| C14 | P1 | Dialog says "2 readers" [Sohan] | Name the groups: "Employers and No-context readers may misread this" |
| C15 | P1 | After the private fix, the post can still break the Lens rule and the warning disappears [Aalvee, Cristina] | Keep the warning on Ready to share; confirm the audience changed |
| C16 | P1 | Results don't say they used an older Lens [Aalvee] | Banner "Your Lens changed since this check" + **Check again** |
| C17 | P1 | Ready to share looks bare [Bhavya] | Post card, platform and audience chips, Copy as the main button |

**Coordination**

- **Reading/results screen:** Nicholas adds reader descriptions, "Why this rating" and the audience label (C6, C8); Ram adds the Lens-changed banner and moves the secondary button (C13, C16). Agree on the layout before either PR merges.
- **Audience display:** the label on results (C8) and the chips on Ready to share (C17) should use one shared chip style.
- Ram's QA, screenshots and Team PDF work starts after the P1s merge on Fri, so it doesn't collide with the C9–C17 push.

### Design notes for C9–C17 (branch `dp6-check-fixes`, built from `main`)

These are the decisions Ram made for C9–C17. Nicholas, use them as a reference for the reading page and wherever your work touches these flows.

**Wording**
- Nothing is called "Post" anymore. Future Lens never publishes, so the unchanged path is **Continue without changes**, and the dialog button is **Continue**. The dialog and Ready to share both say "Future Lens doesn't post for you" (C12). Please don't add new "Post …" labels.
- When we name reader groups in a sentence, use `readerGroupName()` from `src/data/readerGroups.ts`. Card labels like "No Context" read badly in a sentence, so it says "No-context readers" instead. `joinGroupNames()` gives "A, B and C". The dialog lists the groups rated medium or high, worst first (C14).

**Buttons and layout**
- Bottom bar pattern: the secondary choice uses `SecondaryButton` (outlined) stacked **directly above** the `PrimaryButton`, in the screen's fixed `action` bar, never at the end of the scroll. The reading page has Continue without changes above Fix this post (C13). Ready to share has Done above Copy post (C17). If you add actions to the reading page, keep that bar to those two buttons.
- Post facts (platform, audience, topic) use `InfoChip` from `src/components/InfoChip.tsx`. It copies the `metaItem`/`metaChip` style from `dp6-check-composer`, so the reading page can switch its inline chips to `<InfoChip label="Audience" value={…} />` without any visual change. That gives us "one shared chip style" (C8 + C17).
- Banners above the results use the medium (amber) fill with a short sentence and an optional compact `TextButton`. See the Lens-changed banner (C16), which is the first thing in the reading page's scroll.

**Fix flow**
- **Edit it myself** (`FixKind` `'edit'`) is always in the fix sheet, even for custom drafts with no presets. It reopens the composer through the existing `composerSeed`/`composerKey` remount, with the checked draft, platform and audience (C9). If the composer gains new fields (for example `platformOther`), they come back automatically, because the whole `CheckPostRequest` is the seed.
- The rewrite and context choosers show **Your original** once at the top, with its risk badge. Option cards don't repeat it (C10). Context cards show only the ending they add, under "Adds at the end". They fall back to the full text if an option doesn't start with the original draft, so keep preset contexts in the form *original + ending* (C11).
- **Restore my original** on Ready to share is a toggle, so the fix can be reapplied. App state is `restoredOriginal`, and `sharedPost` is what Ready to share shows, copies and hands back to the composer (C10).

**Lens behavior**
- Results still use the Lens snapshot from check time (`checkLens`). If the Lens is saved again, `lensChanged` (compared by value) shows "Your Lens changed since this check" with **Check again**, which reruns `runCheck` on the same draft (C16).
- Ready to share reruns the Lens rule check with `buildPostCheckResult({ ...checkRequest, audience: finalPost.audience }, checkLens)`. It uses the **original draft** with the **final audience**, because a rewrite doesn't change the topic. The warning stays when the fix doesn't satisfy the rule (a Private rule after the Friends fix). An audience change is confirmed as "Public → Friends" (C15). If your topic detection changes `lensNote`, this picks it up automatically.

**Merged with `dp6-check-composer` (done)**
- The conflict in `CheckReadingScreen.tsx` was resolved by keeping both sides. The old in-scroll Post anyway link stays removed.
- Ready to share uses `platformLabel()` and `audienceLabel()` for its chips, the paste hint, the "Audience changed" line and the Lens warning. Any new screen that shows the audience should do the same.
- The reading page's platform, audience and topic chips are now `InfoChip`, the same component as on Ready to share.

## My Lens — Adarsh

**Status:** done on branch `dp6-my-lens` (not merged yet): L1–L11. L10's custom text entry, L12 and L13 are justified below.

**New dependency (L1), for the Source document:** `@react-native-async-storage/async-storage` **2.2.0**, the version Expo SDK 58 pins (same as `npx expo install` writes). npm: https://www.npmjs.com/package/@react-native-async-storage/async-storage · source: https://github.com/react-native-async-storage/async-storage. Runs in Expo Go; nothing to build. After pulling, run `npm ci`.

**Justifications for the report**
- **L10, custom goals:** we added four fixed goals (background check, professional license, starting a business, sports) instead of free text. Every goal maps to wording ("Checks now focus on …") and to tagged Footprint findings; a typed goal has neither, so it would be saved but change nothing, which repeats the "effect is unclear" problem from L8. "Something else" stays as the catch-all.
- **L12, gear icon over the progress bar:** that button is Expo Go's developer menu, drawn by Expo Go on top of every app during development. It isn't part of Future Lens and doesn't appear in a standalone build.
- **L13, no profile editing:** the prototype has no user accounts or sign-in, so there is no profile to edit. The Lens itself is the user's editable profile for this app, and it can be changed any time with Edit my Lens.

**Notes for teammates**
- The Lens is loaded from the phone when the app starts and written on every Save my Lens. Storage lives in `src/data/lensStorage.ts`; unknown IDs from an older save are dropped and missing rules fall back to the defaults, so renaming options won't break a saved Lens.
- New goals (`background-check`, `license`, `business`, `athletics`) have no demo Footprint findings tagged yet. Allen: add them to `goalIds` on any findings where they fit; nothing else needs to change.
- Default sharing rules changed: Politics and Partying now start at **Friends** on both accounts (they were Private on the public account). The demo scenarios use Jokes and Opinions, which are unchanged.
- "Opinions I may change" is now "Opinions that may change"; the Lens note on results picks up the new label automatically.
- `BackHeader` has an optional `backText` prop that shows "‹ Back" next to the chevron. Only the Lens screens use it; other screens are unchanged.

| ID | Pri | Problem [evaluators] | Fix |
| --- | --- | --- | --- |
| L1 | P0 | The Lens disappears when the app restarts [Aalvee, Hoa] | Save it with `@react-native-async-storage/async-storage` (`npx expo install …`; works in Expo Go). Tell Allen the version for the Source document |
| L2 | P0 | "Skip for now" on Step 1 exits setup, but on Steps 2–3 it moves forward [Hoa] | Skip always goes to the next step; header Back exits |
| L3 | P0 | Multi-select options look like radio buttons [Sohan] | Square checkboxes + "Choose all that apply" |
| L4 | P0 | Progress bar has no step number; its colors change between screens [Zion, Bhavya] | "Step 2 of 4" and one color |
| L5 | P0 | Sharing rules are confusing (what the two accounts are, what Private/Friends mean, whether the app changes settings) [Darren, Zion, Willie, Violet] | Intro: "Lens only warns you. It never changes your privacy settings." Define both accounts; add a legend for Public / Friends / Private |
| L6 | P1 | Risky topics default to Public with no warning [Isaac, Zion] | Politics and partying default to Friends; caution when a sensitive topic is set to Public |
| L7 | P1 | Unclear whether changes are saved [Zion] | "Unsaved changes" pill while editing; "Saved" confirmation afterwards |
| L8 | P1 | "Your Lens is on" is vague; effect of each setting unclear; empty space [Willie, Alexa, Aryan] | "Used when you check a post or scan your footprint. Nothing runs in the background." + one "affects …" line per section; tighter layout |
| L9 | P1 | "Opinions I may change" is first person [Divya] | Rename to "Opinions that may change" |
| L10 | P1 | Goals are limited [Darren, Divya] | Add more goal options. **Justify** custom text entries |
| L11 | P1 | "No back button in setup" [Bhavya] | One already exists; make it more visible ("‹ Back") |
| L12 | — | Gear icon covers the progress bar [Isaac] | **Justify:** it's Expo Go's developer button, not our UI |
| L13 | — | No profile editing [Darren] | **Justify:** the prototype has no user accounts |

## Footprint — Allen

**Status:** F1, F2, F4–F15 and F17 merged in PR #7. F3 (Show / From / Sort by rows: account filter, sort by risk or newest) and F16 (Rescan) are on branch `dp6-footprint-filters`, which also tags findings with the four new Lens goals.

| ID | Pri | Problem [evaluators] | Fix |
| --- | --- | --- | --- |
| F1 | P0 | Finding titles are cut off [Ihsan, Aryan, Thien, Sohan, Isaac] | Titles wrap and lead with what's exposed |
| F2 | P1 | List is cluttered; no platform cue; the dots have no meaning [Cristina, Bhavya, Violet] | Source line (account / site + date) on each card; risk shown with a label |
| F3 | P1 | Filters are limited and poorly grouped [Aryan, Cristina, Thien] | Labeled filter rows; Sort by risk or newest |
| F4 | P0 | "Matches my goals" hides high-risk items without saying so [Isaac, Alexa, Thien] | Rename; never hide High items; say how many items are hidden; explain High / Medium / Low |
| F5 | P0 | No suggested action; can't dispute a flag [Aryan, Alexa, Willie, Violet] | "Suggested: …" on each card; **Not a problem** action |
| F6 | P1 | Two separate "Keep" actions [Hoa] | One Keep |
| F7 | P1 | Doesn't explain what is scanned; can't manage accounts [Ihsan, Brandon, Divya, Aryan] | "What we scan and why" on the intro; **Manage accounts** on the results |
| F8 | P1 | Permission sheet wording is confusing; rows look like toggles [Sohan, Divya, Willie] | Plainer copy; rows shown as information, not options |
| F9 | P0 | Picking different accounts gives the same results [Aalvee] | Results only include findings from the selected accounts and list them |
| F10 | P0 | Keeping a post lowers the progress count [Aalvee] | Kept items count as "Reviewed · still visible", not fixed |
| F11 | P1 | Delete suggests it can always be undone [Hoa] | Dialog says a real delete is permanent |
| F12 | P1 | Removal request doesn't say how the reply arrives [Hoa] | Reply-to email field + "The site replies to this email" |
| F13 | P1 | "Make private" guidance contradicts itself [Sohan] | "Only me — friends and the public lose access" |
| F14 | P0 | "Replay demo" button is clutter [Hoa] | Remove it |
| F15 | P1 | Unavailable Career profile is mixed in with real accounts [Thien] | Separate "Coming soon" section |
| F16 | P1 | No "last scanned" time [Violet] | "Scanned just now · Rescan" |
| F17 | P1 | Scan explanation repeats every time [Bhavya] | Skip the confirmation after the first scan in a session |

## Documents and demo

| Task | Owner | Due |
| --- | --- | --- |
| Deck (.pptx): title, POV + target users, 3 tasks, heuristic table, other usability issues, libraries, quality argument (≤500 words), prototype details, screenshots | Allen | Sat Dec 12 |
| ReadMe PDF: "Changes in DP6" section, updated walkthrough, minimum iOS/Android version, limitations | Allen | Sat Dec 12 |
| Source PDF: add new dependencies (vector icons, AsyncStorage) with exact versions and download links | Allen | Sat Dec 12 |
| Team PDF: each person's UI-level contributions (send Ram 2–3 lines) | Ram (everyone sends input) | Sat Dec 12 |
| Fresh screenshots after the code freeze | Ram | Sat Dec 12 |
| 8-minute demo script (who presents what) | Allen | Wed Dec 9 |
| Demo phone: Expo Go on SDK 58, signed in, `--tunnel` tested; two rehearsals | Everyone | Wed Dec 9 |
| Teaching-staff feedback (if anyone has it): forward to Allen for the "other usability issues" slide | Adarsh | ASAP |
| Individual peer evaluation form | Everyone | Sun Dec 13 |

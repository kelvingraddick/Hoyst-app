# Tap In story share

Updated November 5, 2026.

The simplified share uses one compact group in the lower portion of the 9:16 canvas. The small two-line introduction is `I tapped in with my` / `accountability circle.`. Up to five member avatars and a remaining-member badge sit immediately to its right, centered vertically against the entire label. Personal shares use `I tapped in on my` / `personal commitment.` and omit avatars.

The Circle title is left-aligned, bold and italic. Short multiword titles are balanced into two lines; longer titles use up to three lines. iOS uses the native Helvetica Neue Bold Italic face to ensure italic rendering; Android uses its native System italic. No new font asset or dependency is required.

One compact result row contains the recorded quantity when applicable, its accurate status, and one personal streak. Quantity, status and streak share the same small type size and weight. Very faint vertical hairlines replace middots: white at 16% opacity on photo/transparent cards and ink at 12% on neutral cards. The flame sits inline with the cadence-specific streak label, such as `3-week streak`. Unavailable streaks are omitted, without a flame or orphan divider.

Additive build quantities use a literal plus sign, such as `+12 pages`. Limit quantities retain the recorded amount without a plus sign. Avoid goals and confirmation-only build goals omit quantities, including stale numeric data. Partial, goal-met and goal-not-met results retain their actual meaning. Large numbers and long units can wrap to two lines and truncate the unit, keeping the recorded number visible.

The footer contains only the existing Hoyst wordmark, aligned to the common left edge. The fixed story canvas has 36 logical points of bottom padding below the logo group; the 23-point spacing between content rows is retained. There is no visible date, commitment description, category icon, invitation phrase or pill, personal/group section headings, weekly progress grid, group streak, notes, activity history or legend. The existing invite link and native share destinations remain available through the share screen.

Both standard and transparent templates use this same content. Standard shares retain the neutral category tint when no photo exists and the user's photo plus contrast gradient when present. The checkerboard remains preview-only. Exports remain exactly 1080 × 1920 physical pixels with transparent alpha preserved.

The loader and persistence behavior remain unchanged: one selected-entry read in parallel with the existing progress refresh, timeout and fallback handling, a fixed resolved preview, account-change guard, no direct historical reads, and image settlement before capture. Capture now waits for up to five remote avatar images. Existing internal progress metadata remains available without being drawn as extra stats.

## Verification

Six focused suites cover sharing/model/native destinations, the share screen, context loading, the composer and Circle detail. TypeScript and focused lint also pass. iOS and Android local fixtures cover neutral, transparent, photo, long title/five-avatar overflow, personal avoidance confirmation, limit/daily, large quantity/unit, unavailable streak, failed, daily and monthly shares.

The debug host supports `hoyst://tap-in-story-preview/<mode>`. Useful modes include `reading`, `reading-transparent`, `reading-photo`, `movement-transparent`, `limit-daily-transparent`, `personal-avoid-transparent`, `long-large-photo`, `unknown-transparent`, `confirmation`, `failed`, `daily`, `monthly`, and `close`. These use local fixtures and capture a PNG without submissions or account access. Photo fixtures use bundled Hoy artwork; mock photographs are design references only.

- [iOS neutral export](reference/tap-in/simplified-story/spacing-ios-reading.png)
- [iOS transparent export](reference/tap-in/simplified-story/spacing-ios-reading-transparent.png)
- [Android neutral export](reference/tap-in/simplified-story/android-reading.png)
- [Android transparent export](reference/tap-in/simplified-story/android-reading-transparent.png)
- [Native export validation](reference/tap-in/simplified-story/validation.json)
- [Visual comparison and QA](tap-in-story-share-qa.md)

Posting into real social apps, production Tap In submission, physical-device verification and distribution are outside this local verification pass.

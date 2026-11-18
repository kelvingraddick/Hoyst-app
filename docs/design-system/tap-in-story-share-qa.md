# Simplified Tap In story design QA

final result: passed

Verified November 5, 2026.

## Source and implementation

Source visual truth is the approved very faint vertical-divider set in `outputs/circle-story-simplifications-2026-11-05/context-examples/vertical-dividers/`: reading, long-title/larger-group movement, two-person screen-time limit, and personal avoidance. The user's explicit request for very light vertical dividers determines the implemented 16% white opacity, rather than any incidental brightness in generated pixels.

Implementation is the native `TapInStoryShareCard`, rendered in a signed iPhone 18 Pro debug host on iOS 27.0 and Pixel 10 Android emulator. Existing native hosts loaded the updated JavaScript from Metro. This is a JavaScript/TypeScript change; a new archive/distribution binary was not produced. The debug fixtures use local data without Tap In submissions.

Both source and exported cards were normalized to 1080 × 1920. Each combined comparison places the source on the left and the actual native export on the right, at equal scale. Transparent native PNGs are composited over a dark neutral surface. Source photographs are design references, while production shares use the user's proof image; photography is intentionally not a fidelity target. Native photo behavior is separately exercised with bundled Hoy artwork.

The root `design-qa.md` covers unrelated commitment-card work and is preserved. This report owns the story-share verification.

## Comparison evidence

- [iOS reading comparison](reference/tap-in/simplified-story/comparison-ios-reading-detail.png)
- [Android reading comparison](reference/tap-in/simplified-story/comparison-android-reading-detail.png)
- [iOS long title and five avatars plus overflow](reference/tap-in/simplified-story/comparison-ios-movement-detail.png)
- [Android long title and five avatars plus overflow](reference/tap-in/simplified-story/comparison-android-movement-detail.png)
- [iOS limit goal comparison](reference/tap-in/simplified-story/comparison-ios-limit-detail.png)
- [Android personal confirmation comparison](reference/tap-in/simplified-story/comparison-android-personal-detail.png)
- [iOS large quantity/photo](reference/tap-in/simplified-story/ios-long-large-photo.png)
- [Android large quantity/photo](reference/tap-in/simplified-story/android-long-large-photo.png)

Full-size comparison pairs for all four contexts on both platforms are saved beside these focused comparisons. The focused and full exports were opened during review to inspect typography, spacing, hierarchy, alpha, and content behavior.

## Findings and corrections

- Initial [P2]: short titles fitted onto one line, reducing the selected design's title emphasis and shifting the composition downward. Fixed by balancing short multiword titles into two lines; longer titles retain the full available width and up to three lines. Both platforms were recaptured after the change.
- Initial [P2]: the iOS System font rendered the title upright. Fixed with the native Helvetica Neue Bold Italic face on iOS, with System italic retained on Android. The post-fix iOS comparison confirms the requested slant.
- The native introduction and avatar cluster share a row with `alignItems: center`; the avatars sit immediately beside the label with an 8-point gap. The five-member-plus-overflow case fits within the fixed story content width.
- Quantities, status and streak share 11-point regular typography and are separated only by short vertical hairlines. No old progress sections, middots, invitation phrase/pill, category artwork or date remain in the image.
- Build shares use a literal plus sign; limit shares do not. Avoid/confirmation goals omit quantities, including stale numeric values. Unavailable streaks omit the flame and its divider.
- The existing Hoyst logo is a standalone left-aligned footer asset. Long text grows upward; the large-quantity fixture preserves the full number and wraps the custom unit within two lines, without clipping the status, streak or footer.
- No actionable P0/P1/P2 findings remain in the verified states.

Expected native differences include platform font metrics/line wrapping, slightly different flame geometry from the app's existing icon library, and the existing quantity formatter's unit inflection (`min` becomes `mins`). These do not change the recorded result. Very long custom units can truncate after two lines; the number remains visible.

## Validation

- Six focused Jest suites: 164 tests passed, covering share data and native destinations, context loading, share UI/readiness, composer and Circle detail. Remote-avatar capture waits for all five images; pending members are excluded, overflow remains accurate, personal/confirmation states stay quantity-free, and unavailable streaks create no orphan separators.
- TypeScript passed. Focused ESLint passed without warnings. `git diff --check` passed.
- Twenty-four actual native exports passed exact 1080 × 1920 dimension checks. Full alpha-range checks confirm transparent examples retain alpha 0 through 255; preview checkerboards are absent from exports. See [validation.json](reference/tap-in/simplified-story/validation.json).
- Both platforms cover neutral, transparent, photo, long title/more members, limit/daily, personal avoidance confirmation, long large quantity/unit, unavailable streak, confirmation, failed, daily and monthly fixtures.

Real Instagram/Snapchat posting, a production Tap In submission, physical-device verification and release/upload were not performed.

## Bottom-padding follow-up

The user requested additional space below the logo and then explicitly retained the existing row spacing. Bottom padding is now 36 logical points, increased from 12; the 23-point content-row gap is unchanged. Fresh iOS neutral, transparent and long-title exports were inspected. The opaque logo bottom moves from pixel 1873 to pixel 1801, exactly 72 pixels upward in a 1080 × 1920 image, matching the 24-point padding increase. No row gaps changed.

- [Current neutral export](reference/tap-in/simplified-story/spacing-ios-reading.png)
- [Current transparent export](reference/tap-in/simplified-story/spacing-ios-reading-transparent.png)
- [Current long-title export](reference/tap-in/simplified-story/spacing-ios-movement-transparent.png)
- [Before and after, equal-scale lower-content comparison](reference/tap-in/simplified-story/spacing-before-after.png)

The original twenty-four-export validation above describes the preceding full functional pass. This follow-up changes only bottom padding. Focused lint and a standalone signed device build passed.

# Hoyst public beta: iPhone and Android

Free and ongoing. English-language beta for adults 18+ in countries supported by the respective distribution platforms. Recruit broadly through KG.codes and Wave Link. The original November 1 promotion schedule slipped. Begin sharing the current beta now, with planning goals of 25 onboarded accounts within seven days of the public promotion push and at least 50 within fourteen days. These goals are not forecasts.

## November 27 Android public beta available

Public Android enrollment is verified at https://play.google.com/apps/testing/com.wavelinkllc.hoyst. Kelvin completed enrollment using an account outside the internal tester list and confirmed that Google Play offers Install; Safari independently showed You are a tester. The resumed track submission is Published. Share https://hoyst.app/ as the common iPhone/Android destination, with the prepared campaign tags when appropriate.

The platform-aware homepage and Circle invitations are live in Hosting version `19e253b2fdf0b48b`. Visitors see their device first, both choices remain visible, and installation instructions are separate. TestFlight retains the return-to-link/no-code guidance; both platforms explain returning to a Circle invitation after installation. The new invitation function is pinned to `invitepage-00031-yeb`; the existing signup and confirmation pins/revisions, policies and app associations were preserved. All 27 focused checks and the live browser/API/HTTP checks passed. Evidence is in `outputs/android-web-20261127/publication/` and `outputs/android-public-access-20261127/`.

The beta remains free, ongoing and English-language for adults 18+ in supported countries. Android version 1.0 (3) has the previously verified Play-emulator sign-in, invitation and save evidence. This public enrollment check does not add physical Android evidence. Physical Android and spoken VoiceOver remain deferred. There is no replacement launch deadline, and no email campaign or social post was sent by this website rollout.

The first five real first saves remain a learning milestone, including Android, iPhone and mixed-platform Circles. The combined goals remain 25 onboarded testers within seven days and 50 within fourteen days of the actual promotion push. Review mature cohorts and platform breakdowns, deduplicating the same account across devices. New campaign URLs use `hoyst_beta`; earlier `ios_beta_20261101` URLs stay supported and are retained in the catalog.

## November 13: begin sharing

Kelvin chose to start recruiting on the current public beta without freezing or rebuilding it. Share through KG.codes and Wave Link, manual invitations, and explicit Hoyst email opt-ins. Five outside-QA first saves are the first learning milestone, not a prerequisite for sharing. The demo and spoken VoiceOver check can follow. Record the actual first promotion date when sharing begins; this decision alone does not mean a post or email was sent.

## November 9 implementation

Kelvin confirms build 56 is installed and tested on a physical iPhone. The November 4 invitation pass covered public TestFlight installation/launch, installation followed by returning to a Circle invitation, guest signup/join, signed-in nonmember joining, existing-member access, cold opening and a single-URL native share payload. Physical steps were reported by Kelvin and checked against backend membership records; native screenshots are in the private local walkthrough. Owner approval of a pending request passed on physical build 56 in the November 10 follow-up.

The first recruitment milestone is five non-QA testers with a saved non-skip Tap In. Welcome additional testers. The 35–45 second demo is optional for beginning recruitment. No outside pilot first saves have been confirmed. A local 42-second captioned simulator demo draft was recorded November 10 and awaits review; it has no voiceover and has not been published. The private launch desk tracks eligibility, invitations, installation, onboarding, first saved activity, blockers, release-check evidence and the actual public promotion date. It stays outside Git and does not send messages or publish content.

The pending same-account setup-resume change passed review and focused regression checks on November 9. It remains local and is not included in build 56. Keep unrelated story-share visual work separate from launch reliability decisions. Keep the local change available for a later release; Kelvin removed the build freeze as a prerequisite for recruitment on November 13.

The Firebase reconciliation query required a missing collection-group ascending index on `checkIns.createdAt`. That index was added on November 9 while preserving its existing collection indexes, verified READY, and recorded in `firestore.indexes.json`. The read-only aggregate script now runs successfully. Its totals include surviving records and are not a count of eligible outside pilot testers.

Physical owner approval, immediate reminder permission/delivery/opening, saved-Tap-In analytics and maximum-text software-keyboard checks now have evidence. Earlier actual onboarding analytics is verified. The controlled native Release simulator error/privacy/symbolication check also passed. The spoken-feedback portion of VoiceOver remains deferred. No build freeze or new release is required to begin sharing, per Kelvin’s November 13 direction. The scoped VoiceOver navigation check passed. PostHog and Sentry are signed in again. Kelvin chose Hoyst Resend email, social accounts and manual sharing for pilot recruitment, so five named personal recipients are not a prerequisite. Start sharing through those channels now and track the first five real first saves as a learning milestone. The demo can be shared later. Confirm testers are adults 18+ in countries supported by the respective beta platforms; historical email audiences still need matching permission evidence.

## November 10 live follow-up

- Resend read-only check: two Hoyst segment contacts, one Hoyst-topic opt-in and one opt-out, neither globally unsubscribed. The known controlled test address is present and stays excluded. No preference changes or sends occurred. Refresh suppressions before sending.
- PostHog received a saved daily/group/done Tap In from build 56, environment beta, platform iOS, with GeoIP disabled and only approved properties. One onboarding completion from the deleted build 55 QA account is also present. Onboarding receipt is from build 55. The physical QA daily/personal/done save also matched Firebase within one second. Founder/QA profiles are marked `hoyst_internal: true`, and all six saved app queries now use current `pdi.person.properties` so historical QA is excluded. A fresh dashboard reports zero observed outside-QA onboarding completions; Stage reach is guest-inclusive identities.
- Sentry HOYST-4 contains build 55 native-v1 filtered crashes but reports missing app/Hermes symbols. The project was retaining IP addresses. Enabled and verified Prevent Storing of IP Addresses for new events. This does not remove historical event data. An isolated signed Release simulator candidate subsequently delivered HOYST-5 with version/build 1.0 (56), native-v1 filtering and symbolicated AppDelegate.swift frames. Raw JSON has no request, breadcrumbs, extra, user identity or IP; country-only enrichment remains. This is scoped simulator proof, not distributed TestFlight device or Hermes/JavaScript symbolication. The release chat owns the distributed-build check.
- Physical build 56 owner approval passed using a synthetic pending requester in a private QA Circle. Membership became active, count changed 1 to 2 and first eligibility remained next opening. Actual notification permission, one targeted QA reminder delivery/opening and the resulting save also passed. The controlled immediate push does not establish scheduled-job timing or terminated-app routing.
- Maximum-text software-keyboard checks passed on the current-source Debug simulator for custom commitment, multiline commitment and blank email password fields. Keyboard dismissal restores the primary action. This is scoped simulator evidence, not a new TestFlight release or a completed VoiceOver check.

## November 3 restart

Kelvin confirms he installed and used build 55 on his physical iPhone. The release chat reports build 55 Testing for both internal and external groups. This confirms personal installation/use, not completion of every fresh-account, reminder and invitation check. No demo has been recorded and Kelvin has not promoted Hoyst yet.

Historical brand/new-app email permission wording or source cannot currently be identified. Keep the existing Snippeta/Resend and KG.codes/Mailchimp lists out of this rollout's email audience unless matching permission evidence becomes available. Start with KG.codes/Wave Link organic promotion and individually selected personal pilot invitations. Email only explicit Hoyst updates subscribers who remain opted in; refresh preferences before any send. Do not send a permission-request campaign to the uncertain legacy lists.

Current direction, updated November 13: start sharing now and aim for five testers with a saved Tap In. The demo can follow. Installation/signup/save blockers take priority. The pilot should include a fresh install and one friend invitation. Use `launch-copy.md` for the pilot invitation, Story and recording script. The existing campaign identifiers and November 1 analytics cutoff remain unchanged; use actual onboarding timestamps and completed observation windows for cohort rates.

## Prepared assets

- Pilot campaign links cover KG.codes and Wave Link social accounts (`kgcodes_pilot` / `wavelink_pilot`), Hoyst Resend email (`hoyst_pilot`) and personal sharing (`utm_source=personal`, `utm_medium=direct`, `utm_content=pilot_invite`). These approved values are included in the website analytics allowlist and `campaign-links.csv`. The existing website campaign card groups them automatically. Keep tags generic; do not add recipient names, emails or Circle codes. Attribution stays with the first landing in the current anonymous browser session, which expires after 30 minutes of inactivity. Previously dropped labels cannot be reconstructed from PostHog.
- `launch-copy.md`: teaser, launch captions, email copy, Stories, Circle walkthrough, demo recording script and November 15 update template.
- `campaign-links.csv`: tagged links for each account, channel and asset. Use the matching link; avoid adding personal data to tags.
- `audience-template.csv`: normalized input headers for the local permission/deduplication review.
- `../../outputs/beta-launch-20261101/feedback-tracker.xlsx`: local, Git-ignored empty feedback tracker. Keep the working copy private and record concise summaries, not message transcripts or attachments.

## Service setup

**Sentry:** Hoyst project created in Wave Link at https://wave-link.sentry.io/projects/hoyst/. Its DSN is stored only in the ignored local `.env`. No account token is included in tracked code. App initialization sets release/build and filters JavaScript error content. A generic transport check reached Sentry as HOYST-1 with release 1.0 (50). A native startup error, now fixed, reached HOYST-2 and revealed that native crash events bypass the JavaScript filter. The native iOS filter is implemented in commit `96682ef`; React Native does not replace native initialization. Verify controlled-event privacy and symbolication on the distributed build. The release chat reported a missing Hermes dSYM warning for build 55, so full symbolication must not be assumed.

**Resend:** Keep the existing account. Created empty segment `Hoyst` and topic `Hoyst beta updates` (private, default `opt_out`). In Resend’s terminology, that default means no one receives topic mail until explicitly subscribed. Do not add the Snippeta segment or all subscribers to Hoyst broadcasts. Live inventory on October 21: existing Snippeta segment 4,091 contacts, including 88 unsubscribed. Subscription status does not prove permission for Hoyst promotion. A read-only API inventory and local review were saved under ignored `.beta-private/audience/`; the provider export contains no permission wording, so none of these addresses was automatically approved for Hoyst. Kelvin states explicit brand/new-app permission exists and will identify the source; annotate only the matching records once that evidence is supplied.

**Mailchimp:** Keep KG.codes brand marketing in its current audience. Live inventory on October 21: 213 contacts, including 180 email subscribers. The private export includes 180 subscribed, 33 unsubscribed and 5 cleaned addresses; the UI total of 213 excludes the cleaned records. There are six unique addresses shared with Resend, none currently suppressed in either inventory. Subscriber sources: 35 Popup Form, 30 Hosted Signup Form, 63 file import, 15 Mailchimp for iOS, 23 API, 11 Admin Add, and 3 unspecified. All 180 have an opt-in timestamp, but the export contains no historical permission wording or real engagement timestamps. These counts are inventory, not a verified eligible list. Private originals, normalized records and a review queue are under ignored `.beta-private/audience/`; no source subscriptions were changed.

**PostHog:** US project Hoyst (678033) is configured in ignored app `.env` and the public web capture configuration. Autocapture, replay, heatmaps and web vitals are disabled. The project discards client IP data for future events, and explicit events disable location enrichment. The saved dashboard is https://us.posthog.com/project/678033/dashboard/2238566. Seven queries were validated against the live project, including mature cohort rates, raw counts and clearly labeled empty rows. No personal API key was created.

**Website coordination:** The “Redesign Hoyst home page” chat owns the homepage, invitation styling, shared `functions/src/updates` signup implementation and publication decision. This beta chat created the Resend segment/topic/domain, stored the approved key as Firebase Secret Manager `HOYST_RESEND_API_KEY`, and verified the domain after adding all four sending records in GoDaddy. Do not deploy the website from this chat. Preserve the web analytics and privacy changes in that release.

**October 22 publication:** The website chat published Hosting and only `invitePage`, `launchSignup` and `updatesConfirmation`. Current Hosting version `b6dbc9c9770f2ab2` has public one-step checkbox signup enabled (`UPDATES_ENABLED=true`). Production checks passed for the desktop/mobile homepage, original invitation, assets, legal pages, Universal Links association files and request validation. Analytics privacy filters and disclosures were preserved. Both secrets and audience configuration are provisioned, and all three scoped TTL policies are active. See `../website-redesign/publication/README.md` for the initial release and `../website-redesign/checkbox/README.md` for the current signup release.

**Controlled test passed:** Kelvin authorized `development@wavelinkllc.com`. The earlier confirmation-based release sent exactly one confirmation email, with Resend reporting delivery. Its live confirmation, topic opt-out, duplicate signup and replay checks passed. Kelvin subsequently approved immediate signup with an initially unchecked consent box. The current release passed live consent validation and saved-state/reset checks; read-only verification confirms the test address remains opted out with its original consent evidence. First-time direct enrollment was tested in the emulator, without subscribing another production address. No additional email or campaign was sent.

## App and web configuration

For a beta release, local `.env` needs `APP_ENV=beta`, `POSTHOG_PROJECT_KEY`, `POSTHOG_HOST=https://us.i.posthog.com`, and `SENTRY_DSN`. Local development analytics are off unless `ANALYTICS_DEBUG=true`. Set `ANALYTICS_INTERNAL=true` on internal QA builds. Do not distribute a QA build as the public measurement build.

Set the same public capture token and ingestion host in `hosting/beta-config.js`. Public capture tokens are designed for client use; personal API keys are not. Both web and app tracking explicitly exclude user text, email, full URLs and invitation tokens. Replay and touch autocapture are disabled. The website uses a random identifier in sessionStorage with a 30-minute inactivity window, no tracking cookies, and respects Do Not Track / Global Privacy Control. App users can disable optional usage analytics in Settings.

The homepage's optional Hoyst-only signup form posts to `/api/launch-signup` with email and explicit checkbox consent. The required box starts unchecked. Successful new subscriptions are added directly to the Hoyst segment/topic without a confirmation email. The shared implementation in `functions/src/updates` preserves existing opt-outs, privately records consent wording/version/timestamp, and limits requests. Checkbox consent is not email ownership verification. Legacy confirmation links at `/updates/confirm` remain supported for their original lifetime, without bulk activation. The website chat owns configuration, tests and deployment. Signup is never required to install Hoyst. The sending domain `hoyst.app` is verified in Resend. Public DNS setup records are in `resend-dns-records.json`; that file contains no private key. Use `development@wavelinkllc.com` directly for support and email replies, per Kelvin. Sender: Hoyst <updates@hoyst.app>.

Install native dependencies with the existing package manager and run `pod install` in `ios` before rebuilding. The existing “🚀 Commit, build, and deploy to Testflight” chat owns mobile release administration. Build 55 (`006391e`) is Testing for both existing tester groups according to that chat; Kelvin confirms physical installation and use. Website deployment does not update installed mobile builds.

## Saved PostHog dashboard

`node scripts/provision-beta-dashboard.mjs` prints the seven prepared insight definitions without changing anything. For a future scripted update, set `POSTHOG_API_HOST=https://us.posthog.com`, `POSTHOG_PROJECT_ID` and `POSTHOG_PERSONAL_API_KEY` in the process environment, then run:

```sh
node scripts/provision-beta-dashboard.mjs --apply
```

The provisioner saves one dashboard and validates SQL against the live project before saving each card. Progress is stored in ignored `.beta-private/posthog-dashboard.json` so retries reuse the same dashboard/cards. Keep that state when retrying. The live dashboard already exists. The provisioner discovers a same-named dashboard and its insight IDs when private state is absent, so a future update can reuse the UI-created dashboard.

Onboarded testers are unique authenticated accounts observed completing onboarding after November 1 at 15:00 UTC, excluding internal/development events. Activation is a saved `done`, `partial` or `failed` Tap In in the first seven elapsed days after onboarding. A confirmed save requires an active Commitment membership, so it also verifies creation/joining. Skip and rest do not activate. Second-week repeat use requires another non-skip save in the interval from 7 days inclusive to 14 days exclusive after activation. Only fully observed cohorts enter a rate; show eligible, achieved and pending counts. Monthly cadence is separate and needs longer follow-up. Initial activation mode/cadence fixes each user’s segment.

Local deduplication suppresses retries of the same server coverage revision and repeated setup writes. Distinct-account metrics tolerate multiple devices; event totals can still differ from current database records. Optional analytics and blockers can undercount usage. Never treat website sessions as installed testers or infer per-channel installs across TestFlight. Self-reported discovery remains a separate measure.

## Read-only Firebase cross-check

With Google Application Default Credentials authorized for the project:

```sh
node scripts/reconcile-beta-firebase.mjs --project=hoyst-firebase-app --start=2026-11-01T15:00:00Z --end=2026-11-15T15:00:00Z
```

Optional `BETA_INTERNAL_UIDS` excludes known internal accounts. The script reads bounded users, circles and checkIns queries and prints aggregate counts only. It makes no writes. This compares current surviving records, not a full historical event ledger; deleted users/Tap Ins, edits, offline event delivery and profile timestamp differences can explain discrepancies. Investigate differences rather than forcing totals to match. Production data is not needed to manufacture a baseline before the beta exists.

## Email audience review

Export each provider’s subscribed and suppressed records into a private working folder. Preserve originals. Normalize a derived copy to the six headers in `audience-template.csv`: provider (`mailchimp`/`resend`), email, permission_scope (`brand`/`new_products`/`hoyst` only when evidenced), permission_evidence (the actual signup wording or evidence reference), status, last_engaged_at (ISO timestamp of real engagement where available). Leave uncertain permission blank. App registration and a provider’s subscribed flag alone are not permission evidence. Avoid using opens as proof of recent engagement.

```sh
python3 scripts/audit-beta-audience.py .beta-private/mailchimp.csv .beta-private/resend.csv
```

The script writes private per-provider eligible lists, a review file, and aggregate counts. It suppresses addresses with any source unsubscribe/bounce/complaint, deduplicates eligible addresses, and selects the most recently engaged eligible provider record (Mailchimp wins ties). This conservative global suppression policy is specific to this campaign. It does not change source subscriptions, upload contacts or send email. Recheck suppressions immediately before sending. Send 100–250 recent eligible contacts first, review delivery/complaints over 24 hours, then expand. All sends must retain the provider’s real unsubscribe footer.

## Operating calendar

- After technical checks: recruit the first five pilot testers through explicit Hoyst Resend opt-ins, KG.codes/Wave Link social accounts and manual sharing, expanding beyond five if useful. Check fresh install, signup, first Commitment, first Tap In and a Circle invitation. Record the demo while testers start.
- Public promotion day, after pilot blockers are resolved: publish the founder/demo post and Stories, update bio links, pin the announcement and save a Hoyst Beta Highlight. Adapt the same content across accounts and channels. Email only explicit Hoyst updates subscribers still opted in, if there are eligible recipients.
- Days 1–6 after the push: answer installation questions and share a concrete use case and Circle walkthrough. Send at most one relevant reminder to eligible Hoyst subscribers, around day 4. Community updates start on Instagram.
- Day 7: review onboarding counts and mature activation cohorts; planning goal 25 onboarded. Share an improvement and ask one focused question. Mark repeat-use cohorts pending until their full window completes.
- Day 14: planning goal at least 50 onboarded. Review completed cohorts, choose the next three improvements and publish the two-week update.

Weekly budget: 90 minutes content, 60 minutes replies/triage, 30 minutes metrics, 30 minutes campaigns, 30 minutes tester conversations. App development is separate. Kelvin owns promotion, replies and review. No future posts, sends or recurring automation are silently scheduled by these files.

## Release gates

- External TestFlight link accepts a new tester, has room and an unexpired public build. App Store Connect redirected to login during the October 21 check; capacity remains unverified.
- Physical build 56 returning QA login, notification permission, one immediate targeted reminder/opening, saved Tap In and controlled owner approval passed November 10. Five outside-QA first saves remain a learning milestone, rather than a prerequisite for sharing. Scheduled reminder timing and terminated-app notification opening are outside that controlled reminder check.
- Invitation works with Hoyst installed and uninstalled. New users install, return to the invitation page, then tap Open Hoyst. Pending membership is distinct from approval.
- Support and feature choices open Instagram/email; failed mail launch offers Copy email. Clicking a contact route is not a sent ticket.
- Source question appears after new onboarding, can be skipped and does not repeat after answering. Existing completed accounts are not prompted.
- Confirm PostHog events, logout reset, retries, opt-out persistence, missing config/network failure, sensitive-data filtering, internal exclusions and real build metadata.
- Confirm a controlled native-build event reaches Sentry with the native privacy filter applied. Verify symbolication/source-map upload separately; DSN configuration alone does not establish this. The TestFlight chat owns this gate.
- Homepage, invitation pages and privacy disclosures were published October 22 by the website chat. Preserve them in subsequent releases and avoid unrelated backend changes.
- Public Hoyst signup uses the required unchecked consent box and immediate subscription. Live validation, saved-state/reset and existing opt-out preservation passed October 22; first-time direct enrollment passed emulator checks. Legacy confirmation links remain compatible. Check tagged campaign links and each real campaign's unsubscribe footer before sending. The website chat owns subsequent signup deployments and pinned function revisions.

If installation/authentication or saved activity fails, hold broad promotion until fixed. If onboarding stalls, prioritize that flow before expanding email. If people activate but do not return, examine usefulness, cadence and reminders. If Circle activity stalls, examine installation handoff, approval delays and availability of companions. There are no invented retention benchmarks.

# Beta safety review

Kelvin owns the private moderation queue. Reporting is an in-app safety route, separate from analytics and the existing email/Instagram feedback routes. No automatic content moderation or report notifications are configured.

## Review queue

Open the Hoyst Firebase project's Firestore console and inspect `moderationReports` with `status == new`. Check new reports daily while the public beta is active. Prioritize threats, exploitation, harassment and exposed private information. Do not copy report text, image links, reporters or private conversations into PostHog or public launch updates.

Each report contains a reason, reporter and target identifiers, permitted content context, submission time and status. `internalQa == true` identifies controlled review fixtures. Confirm the surrounding context before taking action. Record the review outcome privately, including the reviewer, date, decision and reason. Mark a processed test report `dismissed` with an explicit QA note so it cannot be mistaken for a real allegation.

For a substantiated concern, use the existing authorized administrative tools to restrict the offending account or remove the offending content. Review the exact records and side effects before destructive actions. The beta currently has no moderator-facing in-app console. Do not interpret the presence of a report as proof of abuse or automatically delete an account.

## Block behavior

Members can report a Circle, report another member, report feed content, or block an account. Blocking hides the other account's feed content and previously received inbox activity. The backend prevents reactions and new actor-attributed nudges/inbox notifications in either direction. Existing shared membership and progress remain visible. Settings > Account > Blocked people provides unblocking.

Block preferences are private to their owner. Clients cannot browse moderation reports or modify block/report records directly. The authenticated callables validate target access, reject self reports/blocks and limit report submissions to five per hour. A retried submission reuses its request ID rather than creating a duplicate report.

## Retention and deletion

Unblocking removes the viewer's preference. Account deletion removes that account's own preferences, message-media prefix and reactions while retaining other people's content. Other accounts' own block entries are not automatically removed. Minimal shared read-status metadata can remain and is covered by the deletion support route.

Moderation reports and their context are separate safety records. They currently have no automatic expiry and are not automatically removed when an account or original content is deleted. Requests about safety-record deletion go to development@wavelinkllc.com for a scoped review. Kelvin approved the exact supplemental Privacy wording on November 18, 2026, and the reviewed policy was published. See the [approval record](../legal-drafts/global-beta-20261118/safety-supplement/approval.md). Changes to that retention promise require a separate review.

## Verification evidence

On November 18, 2026, five Auth/Firestore/Storage emulator integration checks passed, including access restrictions, retry deduplication, rate limits, both-direction blocking and account-media/reaction cleanup. Four focused app suites passed 108 tests. The callables, affected notification/reaction functions, account-deletion handler and Firestore rules were deployed. Native Android report/block checks are recorded separately in the Android release evidence; emulator evidence does not establish physical-device behavior.

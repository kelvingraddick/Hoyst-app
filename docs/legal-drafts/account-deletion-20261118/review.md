# Account and selected-data deletion page review

Updated November 18, 2026 after read-only verification of the corrected deployed backend and authorized policy-only publication. Historical review candidate: [delete-account.html](delete-account.html). The public page is now https://hoyst.app/delete-account for both Play deletion fields. Exact released source: [hosting/delete-account.html](../../../hosting/delete-account.html).

**Published.** Kelvin approved the exact [Privacy supplement](../global-beta-20261118/safety-supplement/exact-text.md), and the beta chat authorized publication of the reviewed Privacy, Terms and aligned deletion page independently of Android enrollment. Hosting version `b18f44c895965c38` was released at `2026-11-18T19:53:18.236Z`. The corrected deletion page and safety-retention disclosure are live without review decoration. See [approval](../global-beta-20261118/safety-supplement/approval.md) and [publication/readback evidence](../../../outputs/policy-publication-20261118/README.md). Full public Android activation remains separately gated.

## Corrected deployed behavior

Read-only checks identified `deleteaccount-00016-zop`, `submitsafetyreport-00001-vad` and `setuserblocked-00001-caf`, updated November 18. Relevant deployed source modules exactly match checkout; the active Firestore ruleset also matches local rules. See [revision evidence](../../../outputs/account-deletion-page-20261118/corrected-backend/function-revisions.json), [source comparison](../../../outputs/account-deletion-page-20261118/corrected-backend/source-comparison.json) and [rules read-back](../../../outputs/account-deletion-page-20261118/corrected-backend/firestore-rules.json).

The account handler now explicitly deletes `circles/{circleId}/messages/{uid}/` for discovered non-owned Circles and removes only the deleted user's `likedBy` entries with transactional count updates. The candidate describes removal of that member's message attachments and likes while preserving other members' own attachments and likes. The prior manual-message-attachment wording is superseded. Root's emulator test source verifies scoped file removal, remaining membership/media and remaining reaction counts; the root reports five emulator tests and 108 screen tests passing. Those tests were not rerun or represented as a live destructive check here.

## Current claims and limits

| Page claim | Evidence | Boundary |
|---|---|---|
| Profile → Settings → Delete account, type @username and await success | SettingsScreens DeleteAccountModal and account-service deleteAccount | No real account deletion performed. |
| Profile/handle, private account/progress, Hoyst Auth, memberships, requests, Tap Ins/photo prefixes removed | auth/index.ts deleteAccountDocuments and deleteAccount sequence | Apple/Google provider identities and other people's copies are not deleted. |
| Owned Circles/content, authored feed items, non-owned message attachments and likes removed | auth/index.ts cleanNonOwnedCircleHistory, removeCircleReactionsForUser, deleteOwnedCircles | Does not claim every shared metadata record is gone. |
| Remaining shared read-status metadata can need support review | thread.ts writes circles/{id}/threadReads/{uid}; current auth deletion source has no threadReads cleanup | The candidate keeps a narrow manual-review note, not the now-obsolete attachment claim. |
| Account-linked greeting data and notification provider cleanup | greeting-data.ts and provider-deletion.ts match deployed modules | Conditional purchase-service cleanup and asynchronous provider processing remain conditional; no universal provider completion deadline. |
| Own block preferences removed on unblock/account deletion | safety.ts setUserBlocked deletes entry; auth deletes userPrivate recursively | Other members' own preferences are separate records. |
| Safety reports/context are not automatically erased with account/content deletion | safety.ts writes top-level moderationReports; auth does not remove them | Exact disclosure approved and published. Reports are private from ordinary client access, not anonymous to Hoyst. |
| Security tombstone and hashed transaction claims can remain | auth accountDeletions marker; purchases progressTransactions records | Firestore metadata confirms no TTL configured for these or moderationReports. No total-retention deadline is invented. |
| Independent website signup and all analytics are not automatically erased | account deletion invokes neither Resend/signup cleanup nor analytics provider cleanup | Separate email request route remains explicit. |

## Candidate requests and verification

The static page offers two mailtos to development@wavelinkllc.com: account deletion and selected-data deletion without deleting the account. It explains ownership verification, irreversible owned-Circle effects, and send-the-email versus merely opening a draft. It asks for no password or sign-in code. No scripts, forms, backend or automated submission were added.

Mailto subjects/bodies, anchors and unique IDs passed [candidate checks](../../../outputs/account-deletion-page-20261118/candidate-checks.json). Those checks and [corrected-backend](../../../outputs/account-deletion-page-20261118/corrected-backend/) screenshots are historical prepublication evidence. Current HTTP, exact-byte, responsive and browser evidence is in [policy publication](../../../outputs/policy-publication-20261118/README.md). The archived draft remains outside Hosting; its reviewed derivative is published.

## Adoption record

Kelvin's exact safety collection/purpose/access/retention approval and the beta chat's page-only publication go-ahead were verified before publication. Public Android activation remains separately gated on the verified enrollment URL and release checks. No real account deletion or email request was performed as part of this website publication.

The [Google Play deletion guidance](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en) accepts a prominent customer-service email request route and separately addresses associated-data deletion, justified retention and timely fulfillment. A webpage does not itself prove end-to-end account/provider deletion or store approval.

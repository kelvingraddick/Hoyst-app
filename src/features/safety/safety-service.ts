function functions() {
  return (require('../../lib/firebase/functions') as typeof import('../../lib/firebase/functions')).firebaseFunctions();
}

export type ReportTarget =
  | {type: 'user'; uid: string}
  | {type: 'circle'; circleId: string}
  | {type: 'content'; circleId: string; itemId: string};
export const reportReasons = [
  ['harassment', 'Harassment or bullying'],
  ['hate_or_violence', 'Hate, threats or violence'],
  ['sexual_content', 'Sexual or inappropriate content'],
  ['spam', 'Spam or misleading content'],
  ['other', 'Something else'],
] as const;
export type ReportReason = (typeof reportReasons)[number][0];
export const newReportId = () =>
  (require('../../lib/firebase/firestore') as typeof import('../../lib/firebase/firestore')).firebaseFirestore().collection('moderationReports').doc().id;
export async function submitSafetyReport(
  target: ReportTarget,
  reason: ReportReason,
  requestId: string,
) {
  await functions().httpsCallable('submitSafetyReport')({
    target,
    reason,
    requestId,
  });
}
export async function setUserBlocked(uid: string, blocked: boolean) {
  await functions().httpsCallable('setUserBlocked')({uid, blocked});
}

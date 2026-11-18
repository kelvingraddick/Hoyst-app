import {createHash} from 'node:crypto';
import {
  FieldValue,
  Timestamp,
  type DocumentData,
} from 'firebase-admin/firestore';
import {HttpsError, onCall} from 'firebase-functions/v2/https';
import {z} from 'zod';
import {db} from './firebase';

const documentId = z
  .string()
  .min(1)
  .max(160)
  .refine(value => !value.includes('/') && !['.', '..'].includes(value));
const reportSchema = z
  .object({
    requestId: documentId,
    reason: z.enum([
      'harassment',
      'hate_or_violence',
      'sexual_content',
      'spam',
      'other',
    ]),
    target: z.discriminatedUnion('type', [
      z.object({type: z.literal('user'), uid: documentId}).strict(),
      z.object({type: z.literal('circle'), circleId: documentId}).strict(),
      z
        .object({
          type: z.literal('content'),
          circleId: documentId,
          itemId: documentId,
        })
        .strict(),
    ]),
  })
  .strict();
const blockSchema = z.object({uid: documentId, blocked: z.boolean()}).strict();

async function requireProfile(uid?: string) {
  if (!uid) {throw new HttpsError('unauthenticated', 'Sign in to continue.');}
  const profile = (await db.doc(`users/${uid}`).get()).data();
  if (
    profile?.onboardingStatus !== 'complete' ||
    profile.accountDeletionStartedAt
  ) {
    throw new HttpsError('failed-precondition', 'Complete your profile first.');
  }
  return uid;
}

/** Both directions apply to direct interactions, without exposing another user's block list. */
export async function hasUserBlock(firstUid: string, secondUid: string) {
  if (firstUid === secondUid) {return false;}
  const snapshots = await db.getAll(
    db.doc(`userPrivate/${firstUid}/blocks/${secondUid}`),
    db.doc(`userPrivate/${secondUid}/blocks/${firstUid}`),
  );
  return snapshots.some(snapshot => snapshot.exists);
}

export async function filterUnblockedTargets(uid: string, targets: string[]) {
  const blocked = await Promise.all(
    targets.map(target => hasUserBlock(uid, target)),
  );
  return targets.filter((_, index) => !blocked[index]);
}

export const setUserBlocked = onCall(async request => {
  const uid = await requireProfile(request.auth?.uid);
  const parsed = blockSchema.safeParse(request.data);
  if (!parsed.success)
    {throw new HttpsError('invalid-argument', 'Choose a valid account.');}
  const input = parsed.data;
  if (input.uid === uid)
    {throw new HttpsError('invalid-argument', 'You cannot block yourself.');}
  const ref = db.doc(`userPrivate/${uid}/blocks/${input.uid}`);
  if (!input.blocked) {
    await ref.delete();
    return {blocked: false};
  }
  const profile = (await db.doc(`users/${input.uid}`).get()).data();
  if (profile?.onboardingStatus !== 'complete')
    {throw new HttpsError('not-found', 'Account not found.');}
  await ref.set({
    uid: input.uid,
    displayName: String(profile.displayName ?? 'Hoyst member').slice(0, 60),
    handle: String(profile.handle ?? '').slice(0, 20),
    createdAt: FieldValue.serverTimestamp(),
  });
  return {blocked: true};
});

function pickText(data: DocumentData, fields: string[]) {
  return Object.fromEntries(
    fields
      .filter(field => typeof data[field] === 'string')
      .map(field => [field, String(data[field]).slice(0, 2048)]),
  );
}

export const submitSafetyReport = onCall(async request => {
  const uid = await requireProfile(request.auth?.uid);
  const parsed = reportSchema.safeParse(request.data);
  if (!parsed.success)
    {throw new HttpsError(
      'invalid-argument',
      'Choose a report reason and target.',
    );}
  const {target, reason, requestId} = parsed.data;
  let reportedUid: string;
  let context: Record<string, string>;
  if (target.type === 'user') {
    const profile = (await db.doc(`users/${target.uid}`).get()).data();
    if (profile?.onboardingStatus !== 'complete')
      {throw new HttpsError('not-found', 'Account not found.');}
    reportedUid = target.uid;
    context = pickText(profile, ['displayName', 'handle', 'bio', 'avatarUrl']);
  } else {
    const circleRef = db.doc(`circles/${target.circleId}`);
    const [circleSnapshot, memberSnapshot] = await db.getAll(
      circleRef,
      circleRef.collection('members').doc(uid),
    );
    const circle = circleSnapshot.data();
    const active = memberSnapshot.data()?.status === 'active';
    const publicCircle =
      circle?.privacy === 'public' &&
      (circle.circleMode ?? 'group') === 'group';
    if (!circle || (!active && !(target.type === 'circle' && publicCircle))) {
      throw new HttpsError(
        'permission-denied',
        'You cannot report content you cannot access.',
      );
    }
    if (target.type === 'content') {
      const item = (
        await circleRef.collection('feedItems').doc(target.itemId).get()
      ).data();
      if (!item?.actor?.uid)
        {throw new HttpsError(
          'not-found',
          'This content is no longer available.',
        );}
      reportedUid = String(item.actor.uid);
      context = pickText(item, ['text', 'note', 'mediaImageUrl']);
    } else {
      reportedUid = String(circle.ownerId ?? '');
      context = pickText(circle, ['title', 'commitment']);
    }
  }
  if (reportedUid === uid)
    {throw new HttpsError(
      'invalid-argument',
      'You cannot report your own content.',
    );}
  if (!reportedUid)
    {throw new HttpsError('not-found', 'The account is no longer available.');}
  const reportId = createHash('sha256')
    .update(JSON.stringify([uid, requestId]))
    .digest('hex');
  const reportRef = db.doc(`moderationReports/${reportId}`);
  const rateRef = db.doc(`userPrivate/${uid}`);
  await db.runTransaction(async transaction => {
    const [existing, privateSnapshot] = await Promise.all([
      transaction.get(reportRef),
      transaction.get(rateRef),
    ]);
    if (existing.exists) {return;}
    const privateData = privateSnapshot.data();
    const rate = privateData?.safetyReportRate;
    const now = Date.now();
    const start = rate?.startedAt?.toMillis?.() ?? 0;
    const count = now - start < 3600000 ? Number(rate?.count ?? 0) : 0;
    if (count >= 5)
      {throw new HttpsError(
        'resource-exhausted',
        'You have sent several reports. Please try again later or contact support.',
      );}
    transaction.create(reportRef, {
      reporterUid: uid,
      reportedUid,
      target,
      reason,
      context,
      status: 'new',
      createdAt: FieldValue.serverTimestamp(),
      internalQa:
        privateData?.internalQa === true || privateData?.reviewAccount === true,
    });
    transaction.set(
      rateRef,
      {
        safetyReportRate: {
          startedAt: Timestamp.fromMillis(count ? start : now),
          count: count + 1,
        },
      },
      {merge: true},
    );
  });
  return {received: true};
});

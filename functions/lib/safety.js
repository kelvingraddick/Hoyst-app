"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.submitSafetyReport = exports.setUserBlocked = void 0;
exports.hasUserBlock = hasUserBlock;
exports.filterUnblockedTargets = filterUnblockedTargets;
const node_crypto_1 = require("node:crypto");
const firestore_1 = require("firebase-admin/firestore");
const https_1 = require("firebase-functions/v2/https");
const zod_1 = require("zod");
const firebase_1 = require("./firebase");
const documentId = zod_1.z
    .string()
    .min(1)
    .max(160)
    .refine(value => !value.includes('/') && !['.', '..'].includes(value));
const reportSchema = zod_1.z
    .object({
    requestId: documentId,
    reason: zod_1.z.enum([
        'harassment',
        'hate_or_violence',
        'sexual_content',
        'spam',
        'other',
    ]),
    target: zod_1.z.discriminatedUnion('type', [
        zod_1.z.object({ type: zod_1.z.literal('user'), uid: documentId }).strict(),
        zod_1.z.object({ type: zod_1.z.literal('circle'), circleId: documentId }).strict(),
        zod_1.z
            .object({
            type: zod_1.z.literal('content'),
            circleId: documentId,
            itemId: documentId,
        })
            .strict(),
    ]),
})
    .strict();
const blockSchema = zod_1.z.object({ uid: documentId, blocked: zod_1.z.boolean() }).strict();
async function requireProfile(uid) {
    if (!uid) {
        throw new https_1.HttpsError('unauthenticated', 'Sign in to continue.');
    }
    const profile = (await firebase_1.db.doc(`users/${uid}`).get()).data();
    if (profile?.onboardingStatus !== 'complete' ||
        profile.accountDeletionStartedAt) {
        throw new https_1.HttpsError('failed-precondition', 'Complete your profile first.');
    }
    return uid;
}
/** Both directions apply to direct interactions, without exposing another user's block list. */
async function hasUserBlock(firstUid, secondUid) {
    if (firstUid === secondUid) {
        return false;
    }
    const snapshots = await firebase_1.db.getAll(firebase_1.db.doc(`userPrivate/${firstUid}/blocks/${secondUid}`), firebase_1.db.doc(`userPrivate/${secondUid}/blocks/${firstUid}`));
    return snapshots.some(snapshot => snapshot.exists);
}
async function filterUnblockedTargets(uid, targets) {
    const blocked = await Promise.all(targets.map(target => hasUserBlock(uid, target)));
    return targets.filter((_, index) => !blocked[index]);
}
exports.setUserBlocked = (0, https_1.onCall)(async (request) => {
    const uid = await requireProfile(request.auth?.uid);
    const parsed = blockSchema.safeParse(request.data);
    if (!parsed.success) {
        throw new https_1.HttpsError('invalid-argument', 'Choose a valid account.');
    }
    const input = parsed.data;
    if (input.uid === uid) {
        throw new https_1.HttpsError('invalid-argument', 'You cannot block yourself.');
    }
    const ref = firebase_1.db.doc(`userPrivate/${uid}/blocks/${input.uid}`);
    if (!input.blocked) {
        await ref.delete();
        return { blocked: false };
    }
    const profile = (await firebase_1.db.doc(`users/${input.uid}`).get()).data();
    if (profile?.onboardingStatus !== 'complete') {
        throw new https_1.HttpsError('not-found', 'Account not found.');
    }
    await ref.set({
        uid: input.uid,
        displayName: String(profile.displayName ?? 'Hoyst member').slice(0, 60),
        handle: String(profile.handle ?? '').slice(0, 20),
        createdAt: firestore_1.FieldValue.serverTimestamp(),
    });
    return { blocked: true };
});
function pickText(data, fields) {
    return Object.fromEntries(fields
        .filter(field => typeof data[field] === 'string')
        .map(field => [field, String(data[field]).slice(0, 2048)]));
}
exports.submitSafetyReport = (0, https_1.onCall)(async (request) => {
    const uid = await requireProfile(request.auth?.uid);
    const parsed = reportSchema.safeParse(request.data);
    if (!parsed.success) {
        throw new https_1.HttpsError('invalid-argument', 'Choose a report reason and target.');
    }
    const { target, reason, requestId } = parsed.data;
    let reportedUid;
    let context;
    if (target.type === 'user') {
        const profile = (await firebase_1.db.doc(`users/${target.uid}`).get()).data();
        if (profile?.onboardingStatus !== 'complete') {
            throw new https_1.HttpsError('not-found', 'Account not found.');
        }
        reportedUid = target.uid;
        context = pickText(profile, ['displayName', 'handle', 'bio', 'avatarUrl']);
    }
    else {
        const circleRef = firebase_1.db.doc(`circles/${target.circleId}`);
        const [circleSnapshot, memberSnapshot] = await firebase_1.db.getAll(circleRef, circleRef.collection('members').doc(uid));
        const circle = circleSnapshot.data();
        const active = memberSnapshot.data()?.status === 'active';
        const publicCircle = circle?.privacy === 'public' &&
            (circle.circleMode ?? 'group') === 'group';
        if (!circle || (!active && !(target.type === 'circle' && publicCircle))) {
            throw new https_1.HttpsError('permission-denied', 'You cannot report content you cannot access.');
        }
        if (target.type === 'content') {
            const item = (await circleRef.collection('feedItems').doc(target.itemId).get()).data();
            if (!item?.actor?.uid) {
                throw new https_1.HttpsError('not-found', 'This content is no longer available.');
            }
            reportedUid = String(item.actor.uid);
            context = pickText(item, ['text', 'note', 'mediaImageUrl']);
        }
        else {
            reportedUid = String(circle.ownerId ?? '');
            context = pickText(circle, ['title', 'commitment']);
        }
    }
    if (reportedUid === uid) {
        throw new https_1.HttpsError('invalid-argument', 'You cannot report your own content.');
    }
    if (!reportedUid) {
        throw new https_1.HttpsError('not-found', 'The account is no longer available.');
    }
    const reportId = (0, node_crypto_1.createHash)('sha256')
        .update(JSON.stringify([uid, requestId]))
        .digest('hex');
    const reportRef = firebase_1.db.doc(`moderationReports/${reportId}`);
    const rateRef = firebase_1.db.doc(`userPrivate/${uid}`);
    await firebase_1.db.runTransaction(async (transaction) => {
        const [existing, privateSnapshot] = await Promise.all([
            transaction.get(reportRef),
            transaction.get(rateRef),
        ]);
        if (existing.exists) {
            return;
        }
        const privateData = privateSnapshot.data();
        const rate = privateData?.safetyReportRate;
        const now = Date.now();
        const start = rate?.startedAt?.toMillis?.() ?? 0;
        const count = now - start < 3600000 ? Number(rate?.count ?? 0) : 0;
        if (count >= 5) {
            throw new https_1.HttpsError('resource-exhausted', 'You have sent several reports. Please try again later or contact support.');
        }
        transaction.create(reportRef, {
            reporterUid: uid,
            reportedUid,
            target,
            reason,
            context,
            status: 'new',
            createdAt: firestore_1.FieldValue.serverTimestamp(),
            internalQa: privateData?.internalQa === true || privateData?.reviewAccount === true,
        });
        transaction.set(rateRef, {
            safetyReportRate: {
                startedAt: firestore_1.Timestamp.fromMillis(count ? start : now),
                count: count + 1,
            },
        }, { merge: true });
    });
    return { received: true };
});

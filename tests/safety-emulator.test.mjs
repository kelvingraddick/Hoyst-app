import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {before, after, test} from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {doc, getDoc, setDoc, collection, getDocs} from 'firebase/firestore';

for (const key of [
  'FIRESTORE_EMULATOR_HOST',
  'FIREBASE_AUTH_EMULATOR_HOST',
  'FIREBASE_STORAGE_EMULATOR_HOST',
]) {
  if (!process.env[key])
    throw new Error(`Disposable safety checks require ${key}.`);
}
if (!process.env.GCLOUD_PROJECT?.startsWith('demo-'))
  throw new Error('A demo project is required.');
process.env.ONESIGNAL_APP_ID = '';
process.env.PROGRESS_PURCHASES_CONFIGURED = 'false';
process.env.REVENUECAT_DELETION_CONFIGURED = 'false';
const require = createRequire(import.meta.url);
const {db} = require('../functions/lib/firebase');
const functionRequire = createRequire(new URL('../functions/package.json', import.meta.url));
const {getStorage} = functionRequire('firebase-admin/storage');
const {
  setUserBlocked,
  submitSafetyReport,
  hasUserBlock,
  filterUnblockedTargets,
} = require('../functions/lib/safety');
const {toggleCircleThreadItemLike} = require('../functions/lib/thread');
const {createInboxEvent} = require('../functions/lib/notifications');
const {deleteAccount} = require('../functions/lib/auth');
const ids = [
  'safety-owner',
  'safety-target',
  'safety-outsider',
  'safety-delete',
];
const circleId = 'safety-circle';
let rules;
const call = (fn, data, uid = ids[0]) =>
  fn.run({auth: uid ? {uid, token: {}} : undefined, data});
before(async () => {
  rules = await initializeTestEnvironment({
    projectId: process.env.GCLOUD_PROJECT,
    firestore: {
      rules: readFileSync(
        new URL('../firestore.rules', import.meta.url),
        'utf8',
      ),
    },
  });
  for (const uid of ids) {
    await db
      .doc(`users/${uid}`)
      .set({
        displayName: uid,
        handle: uid.replaceAll('-', '_'),
        onboardingStatus: 'complete',
        timezone: 'UTC',
      });
    await db.doc(`userPrivate/${uid}`).set({internalQa: true});
  }
  await db
    .doc(`circles/${circleId}`)
    .set({
      ownerId: ids[1],
      title: 'Private safety fixture',
      commitment: 'Walk',
      privacy: 'private',
      circleMode: 'group',
      lifecycleStatus: 'active',
      memberCount: 3,
      timezone: 'UTC',
      commitmentCadence: 'daily',
      commitmentFrequency: {tapInsPerWeek: 7},
    });
  for (const uid of [ids[0], ids[1], ids[3]])
    await db
      .doc(`circles/${circleId}/members/${uid}`)
      .set({uid, status: 'active', role: uid === ids[1] ? 'owner' : 'member'});
  await db
    .doc(`circles/${circleId}/feedItems/test-message`)
    .set({
      actor: {uid: ids[1]},
      text: 'Synthetic message',
      kind: 'message',
      likeCount: 0,
    });
});
after(async () => {
  await rules?.cleanup();
  await db.recursiveDelete(db.doc(`circles/${circleId}`));
  for (const uid of ids) {
    await db.recursiveDelete(db.doc(`users/${uid}`));
    await db.recursiveDelete(db.doc(`userPrivate/${uid}`));
    await db.doc(`accountDeletions/${uid}`).delete();
  }
  const reports = await db.collection('moderationReports').get();
  await Promise.all(
    reports.docs
      .filter(x => ids.includes(x.data().reporterUid))
      .map(x => x.ref.delete()),
  );
  await getStorage()
    .bucket()
    .deleteFiles({prefix: `circles/${circleId}/`, force: true});
});
test('report authorization, private context and retry deduplication', async () => {
  const data = {
    requestId: 'report-1',
    reason: 'harassment',
    target: {type: 'content', circleId, itemId: 'test-message'},
  };
  await assert.rejects(
    call(submitSafetyReport, data, null),
    e => e.code === 'unauthenticated',
  );
  await assert.rejects(
    call(submitSafetyReport, data, ids[2]),
    e => e.code === 'permission-denied',
  );
  await call(submitSafetyReport, data);
  await call(submitSafetyReport, data);
  const reports = await db
    .collection('moderationReports')
    .where('reporterUid', '==', ids[0])
    .get();
  assert.equal(reports.size, 1);
  const report = reports.docs[0].data();
  assert.equal(report.context.text, 'Synthetic message');
  assert.equal(report.reportedUid, ids[1]);
  assert.equal(report.internalQa, true);
  assert.equal(report.status, 'new');
  await assert.rejects(
    call(submitSafetyReport, {...data, target: {type: 'user', uid: ids[0]}}),
    e => e.code === 'invalid-argument',
  );
  await assert.rejects(
    call(submitSafetyReport, {...data, email: 'not-allowed@example.invalid'}),
    e => e.code === 'invalid-argument',
  );
  await assert.rejects(
    call(submitSafetyReport, {...data, target: {type: 'user', uid: '../bad'}}),
    e => e.code === 'invalid-argument',
  );
});
test('report rate limit permits retries without adding duplicates', async () => {
  for (let i = 2; i <= 5; i++)
    await call(submitSafetyReport, {
      requestId: `report-${i}`,
      reason: 'spam',
      target: {type: 'user', uid: ids[1]},
    });
  await assert.rejects(
    call(submitSafetyReport, {
      requestId: 'report-6',
      reason: 'spam',
      target: {type: 'user', uid: ids[1]},
    }),
    e => e.code === 'resource-exhausted',
  );
  await call(submitSafetyReport, {
    requestId: 'report-5',
    reason: 'spam',
    target: {type: 'user', uid: ids[1]},
  });
  assert.equal(
    (
      await db
        .collection('moderationReports')
        .where('reporterUid', '==', ids[0])
        .get()
    ).size,
    5,
  );
});
test('blocking is bilateral for nudges, reactions and inbox delivery, and reversible', async () => {
  await assert.rejects(
    call(setUserBlocked, {uid: ids[0], blocked: true}),
    e => e.code === 'invalid-argument',
  );
  await call(setUserBlocked, {uid: ids[1], blocked: true});
  assert.equal(await hasUserBlock(ids[0], ids[1]), true);
  assert.equal(await hasUserBlock(ids[1], ids[0]), true);
  assert.deepEqual(await filterUnblockedTargets(ids[0], [ids[1], ids[2]]), [
    ids[2],
  ]);
  await assert.rejects(
    call(toggleCircleThreadItemLike, {circleId, itemId: 'test-message'}),
    e => e.code === 'permission-denied',
  );
  const result = await createInboxEvent({
    uid: ids[0],
    actor: {uid: ids[1], displayName: 'Fixture'},
    type: 'nudge',
    title: 'Fixture',
    body: 'Fixture',
    preferenceKey: 'nudges',
    deeplink: {screen: 'Inbox'},
    dedupeKey: 'safety-blocked-notification',
    deliveryPriority: 'suppressed',
  });
  assert.equal(result.created, false);
  assert.equal(
    (await db.doc(`userPrivate/${ids[0]}/inbox/${result.eventId}`).get())
      .exists,
    false,
  );
  await call(setUserBlocked, {uid: ids[1], blocked: false});
  assert.equal(await hasUserBlock(ids[0], ids[1]), false);
  assert.equal(
    (await call(toggleCircleThreadItemLike, {circleId, itemId: 'test-message'}))
      .liked,
    true,
  );
});
test('rules keep block lists private and moderation reports inaccessible to clients', async () => {
  await call(setUserBlocked, {uid: ids[1], blocked: true});
  const own = rules.authenticatedContext(ids[0]).firestore();
  const other = rules.authenticatedContext(ids[1]).firestore();
  await assertSucceeds(
    getDoc(doc(own, `userPrivate/${ids[0]}/blocks/${ids[1]}`)),
  );
  await assertFails(
    getDoc(doc(other, `userPrivate/${ids[0]}/blocks/${ids[1]}`)),
  );
  await assertFails(
    setDoc(doc(own, `userPrivate/${ids[0]}/blocks/${ids[1]}`), {uid: ids[1]}),
  );
  await assertFails(getDocs(collection(own, 'moderationReports')));
  await assertFails(
    setDoc(doc(own, 'moderationReports/fake'), {status: 'new'}),
  );
});
test('account deletion removes only its message media in a non-owned Circle', async () => {
  const bucket = getStorage().bucket();
  const ownPath = `circles/${circleId}/messages/${ids[3]}/example.jpg`;
  const otherPath = `circles/${circleId}/messages/${ids[1]}/example.jpg`;
  await bucket.file(ownPath).save('synthetic deleted-account photo');
  await bucket.file(otherPath).save('synthetic retained-member photo');
  await db
    .doc(`circles/${circleId}/feedItems/deleted-account-message`)
    .set({actor: {uid: ids[3]}, kind: 'message'});
  await db.doc(`circles/${circleId}/feedItems/retained-message`).set({actor: {uid: ids[1]}, kind: 'message', likedBy: {[ids[3]]: true, [ids[0]]: true}, likeCount: 2});
  await call(deleteAccount, {}, ids[3]);
  assert.equal((await bucket.file(ownPath).exists())[0], false);
  assert.equal((await bucket.file(otherPath).exists())[0], true);
  assert.equal(
    (
      await db
        .doc(`circles/${circleId}/feedItems/deleted-account-message`)
        .get()
    ).exists,
    false,
  );
  assert.equal(
    (await db.doc(`circles/${circleId}/members/${ids[1]}`).get()).exists,
    true,
  );
  const retained = (await db.doc(`circles/${circleId}/feedItems/retained-message`).get()).data();
  assert.equal(retained.likedBy[ids[3]], undefined);
  assert.equal(retained.likedBy[ids[0]], true);
  assert.equal(retained.likeCount, 1);
});

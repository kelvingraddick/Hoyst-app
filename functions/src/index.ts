import {onRequest} from 'firebase-functions/v2/https';

export {emailModules} from './emails';
export {launchSignup, updatesConfirmation} from './updates';
export {
  markInboxEventsRead,
  markInboxEventRead,
  notificationModules,
  repairPushSubscription,
  sendEveningActivityRecaps,
  sendFinalTapInWarnings,
  sendMiddayTapInReminders,
  sendRoutineEngagementNotifications,
  updateNotificationSettings,
} from './notifications';
export {completeProfile, deleteAccount} from './auth';
export {
  processTapInSideEffects,
  removeTapIn,
  submitTapIn,
  updateTapInDetails,
} from './checkins';
export {
  archiveCircle,
  convertPersonalCircle,
  createCircle,
  deleteCircle,
  joinCircle,
  leaveCircle,
  nudgeCircleMembers,
  reviewJoinRequest,
  unarchiveCircle,
  updateCircle,
} from './circles';
export {generateHomeGreeting} from './homeGreeting';
export {getProfileSummary} from './profile';
export {
  checkProfileUsername,
  updateProfile,
  refreshMemberProfile,
} from './profile/edit';
export {
  backfillMomentumOpportunities,
  materializeMomentumOpportunities,
} from './momentum';
export {
  markCircleThreadRead,
  sendCircleThreadMessage,
  toggleCircleThreadItemLike,
} from './thread';
export {invitePage, resolveCircleInvite, rotateCircleInvite} from './invites';

export const healthcheck = onRequest((request, response) => {
  response.json({
    app: 'hoyst-functions',
    method: request.method,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

export {
  suggestPublicCircles,
  searchPublicCircles,
  maintainPublicCircleSearch,
  projectPublicTapIn,
  refreshPublicActivityMembership,
  refreshPublicActivityCircle,
  refreshPublicActivityProfile,
} from './discovery';

export {
  ensureProgress,
  completeProgressTask,
  getRestoreOptions,
  restoreStreak,
  syncProgressPurchases,
  progressPurchaseWebhook,
} from './progress';
export {
  reconcileProgressTapIn,
  initializeProgressAccount,
  reconcileProgressMembership,
  reconcileProgressReminders,
  reconcileProgressRestore,
} from './progress/triggers';

export {getProgressMonth, getProgressDayActivity} from './progress/history';

export {acceptLegalTerms} from './auth/legal';
export {refreshPublicProfile} from './profile/public';
export {setUserBlocked, submitSafetyReport} from './safety';

export {expireHomeGreetingData} from './auth/greeting-data';

export {
  refreshCircleProgress,
  reconcileCircleProgressCheckIn,
  reconcileCircleProgressMembership,
  reconcileCircleProgressConfiguration,
  reconcileCircleProgressRollover,
} from './circles/progress';

export {finalizeTapInCompletion} from './checkins/completion';

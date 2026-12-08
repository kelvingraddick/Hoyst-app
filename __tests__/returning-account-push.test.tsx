import React from 'react';
import renderer, {act} from 'react-test-renderer';

import {AuthStateProvider} from '../src/features/auth/providers/AuthStateProvider';
import {useSessionStore} from '../src/store/session-store';
import type {UserProfile} from '../src/types/models';

type ProfileListener = (
  profile: UserProfile | undefined,
  fromCache: boolean,
) => void;
const authUser = {uid: 'signed-in-user', providerData: []};
const mockOnAuthStateChanged = jest.fn(
  (_listener: (user: typeof authUser) => void) => jest.fn(),
);
const mockSubscribeToUserProfile = jest.fn(
  (_uid: string, _listener: ProfileListener) => jest.fn(),
);
const mockIdentifyPushUser = jest.fn().mockResolvedValue(undefined);
const mockSyncPushSubscription = jest.fn().mockResolvedValue(false);

jest.mock('../src/lib/firebase/auth', () => ({
  firebaseAuth: () => ({onAuthStateChanged: mockOnAuthStateChanged}),
}));
jest.mock('../src/lib/analytics', () => ({identifyAnalytics: jest.fn()}));
jest.mock('../src/lib/notifications', () => ({
  clearPushUser: jest.fn().mockResolvedValue(undefined),
  identifyPushUser: (...args: unknown[]) => mockIdentifyPushUser(...args),
  syncPushSubscription: (...args: unknown[]) =>
    mockSyncPushSubscription(...args),
}));
jest.mock('../src/features/auth/services/auth-service', () => ({
  configureAuthProviders: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('../src/features/auth/services/account-service', () => ({
  subscribeToUserProfile: (uid: string, listener: ProfileListener) =>
    mockSubscribeToUserProfile(uid, listener),
}));

const completedProfile: UserProfile = {
  id: authUser.uid,
  name: 'Existing member',
  handle: 'existing-member',
  onboardingStatus: 'complete',
  timezone: 'UTC',
};

let tree: renderer.ReactTestRenderer;
let emitProfile: ProfileListener;

beforeEach(() => {
  jest.clearAllMocks();
  act(() => {
    tree = renderer.create(<AuthStateProvider />);
  });
  const [[emitAuthUser]] = mockOnAuthStateChanged.mock.calls;
  act(() => emitAuthUser(authUser));
  const [, profileListener] = mockSubscribeToUserProfile.mock.calls[0];
  emitProfile = profileListener;
});

afterEach(() => {
  act(() => tree.unmount());
});

it('requests push permission once when sign-in finds an already-completed profile', () => {
  expect(mockIdentifyPushUser).toHaveBeenCalledWith(authUser.uid);
  act(() => emitProfile(undefined, true));
  act(() => emitProfile(completedProfile, true));
  expect(mockSyncPushSubscription).not.toHaveBeenCalled();

  act(() => emitProfile(completedProfile, false));
  act(() => emitProfile({...completedProfile, name: 'Updated name'}, false));

  expect(useSessionStore.getState().status).toBe('authenticatedReady');
  expect(mockSyncPushSubscription).toHaveBeenCalledTimes(1);
  expect(mockSyncPushSubscription).toHaveBeenCalledWith({
    requestPermissionIfPossible: true,
  });
});

it('leaves the permission prompt to onboarding when the user creates their profile after sign-in', () => {
  act(() => emitProfile(undefined, false));
  expect(useSessionStore.getState().status).toBe(
    'authenticatedIncompleteProfile',
  );

  act(() => emitProfile(completedProfile, false));

  expect(useSessionStore.getState().status).toBe('authenticatedReady');
  expect(mockSyncPushSubscription).not.toHaveBeenCalled();
});

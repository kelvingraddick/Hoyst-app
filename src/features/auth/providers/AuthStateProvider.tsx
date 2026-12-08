import {identifyAnalytics} from '../../../lib/analytics';
import React, {useEffect, type PropsWithChildren} from 'react';
import type {FirebaseAuthTypes} from '@react-native-firebase/auth';

import {firebaseAuth} from '../../../lib/firebase/auth';
import {
  clearPushUser,
  identifyPushUser,
  syncPushSubscription,
} from '../../../lib/notifications';
import {useUserProfileStore} from '../../../store/profile-store';
import {
  useSessionStore,
  type AuthSessionUser,
} from '../../../store/session-store';
import {configureAuthProviders} from '../services/auth-service';
import {subscribeToUserProfile} from '../services/account-service';

function mapAuthUser(user: FirebaseAuthTypes.User): AuthSessionUser {
  return {
    displayName: user.displayName ?? undefined,
    email: user.email ?? undefined,
    phoneNumber: user.phoneNumber ?? undefined,
    photoURL: user.photoURL ?? undefined,
    providerIds: user.providerData.map(provider => provider.providerId),
    uid: user.uid,
  };
}

export function AuthStateProvider({
  children,
}: PropsWithChildren): React.JSX.Element {
  const setAuthenticatedIncompleteProfile = useSessionStore(
    state => state.setAuthenticatedIncompleteProfile,
  );
  const setAuthenticatedReady = useSessionStore(
    state => state.setAuthenticatedReady,
  );
  const setAuthenticating = useSessionStore(state => state.setAuthenticating);
  const setGuest = useSessionStore(state => state.setGuest);
  const setInitializing = useSessionStore(state => state.setInitializing);
  const setProfile = useUserProfileStore(state => state.setProfile);

  useEffect(() => {
    configureAuthProviders().catch(() => undefined);
    setInitializing();

    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = firebaseAuth().onAuthStateChanged(user => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;

      if (!user) {
        identifyAnalytics(undefined);
        setProfile(undefined);
        clearPushUser().catch(() => undefined);
        setGuest();
        return;
      }

      identifyAnalytics(user.uid);
      const sessionUser = mapAuthUser(user);
      identifyPushUser(user.uid).catch(() => undefined);
      setAuthenticating(sessionUser);

      let receivedServerProfile = false;
      unsubscribeProfile = subscribeToUserProfile(
        user.uid,
        (profile, fromCache) => {
          // A fresh install can have an empty cache even for a returning user.
          const isFirstServerProfile = !fromCache && !receivedServerProfile;
          receivedServerProfile ||= !fromCache;
          setProfile(profile);
          if (profile?.onboardingStatus === 'complete') {
            setAuthenticatedReady(sessionUser);
            if (isFirstServerProfile) {
              syncPushSubscription({requestPermissionIfPossible: true}).catch(
                () => undefined,
              );
            }
            return;
          }

          setAuthenticatedIncompleteProfile(sessionUser);
        },
        () => {
          setProfile(undefined);
          setAuthenticatedIncompleteProfile(sessionUser);
        },
      );
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, [
    setAuthenticatedIncompleteProfile,
    setAuthenticatedReady,
    setAuthenticating,
    setGuest,
    setInitializing,
    setProfile,
  ]);

  return <>{children}</>;
}

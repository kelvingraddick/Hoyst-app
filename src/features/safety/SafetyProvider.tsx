import React, {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {firebaseFirestore} from '../../lib/firebase/firestore';
import {useSessionStore} from '../../store/session-store';
import {SafetyContext, type BlockedPerson} from './SafetyContext';

const emptyPeople: BlockedPerson[] = [];

export function SafetyProvider({children}: {children: ReactNode}) {
  const uid = useSessionStore(state =>
    state.status === 'authenticatedReady' ? state.user?.uid : undefined,
  );
  const [data, setData] = useState<{
    uid?: string;
    people: BlockedPerson[];
    loading: boolean;
    error: boolean;
  }>({people: [], loading: false, error: false});
  useEffect(() => {
    if (!uid) {
      setData({people: [], loading: false, error: false});
      return;
    }
    let active = true;
    setData({uid, people: [], loading: true, error: false});
    const unsubscribe = firebaseFirestore()
      .collection('userPrivate')
      .doc(uid)
      .collection('blocks')
      .onSnapshot(
        snapshot => {
          if (active)
            {setData({
              uid,
              loading: false,
              error: false,
              people: snapshot.docs.map(doc => ({
                uid: doc.id,
                displayName: String(doc.data().displayName || 'Hoyst member'),
                handle: String(doc.data().handle || ''),
              })),
            });}
        },
        () => {
          if (active)
            {setData(previous => ({
              uid,
              people: previous.uid === uid ? previous.people : [],
              loading: false,
              error: true,
            }));}
        },
      );
    return () => {
      active = false;
      unsubscribe();
    };
  }, [uid]);
  const value = useMemo(() => {
    const people = data.uid === uid ? data.people : emptyPeople;
    return {
      people,
      blockedIds: new Set(people.map(person => person.uid)),
      loading: Boolean(uid && (data.uid !== uid || data.loading)),
      error: data.uid === uid && data.error,
    };
  }, [data, uid]);
  return (
    <SafetyContext.Provider value={value}>{children}</SafetyContext.Provider>
  );
}

import {createContext, useContext} from 'react';
export type BlockedPerson = {uid: string; displayName: string; handle: string};
export const SafetyContext = createContext({
  people: [] as BlockedPerson[],
  blockedIds: new Set<string>(),
  loading: false,
  error: false,
});
export const useSafety = () => useContext(SafetyContext);

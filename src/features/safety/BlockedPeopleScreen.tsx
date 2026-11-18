import React from 'react';
import {Alert} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import {DSListRow, DSSurface, DSText} from '../../design/system';
import type {RootStackParamList} from '../../navigation/types';
import {
  ProfileScaffold,
  ProfileTheme,
} from '../profile/components/ProfileScaffold';
import {useSafety} from './SafetyContext';
import {setUserBlocked} from './safety-service';

export function BlockedPeopleScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'BlockedPeople'>) {
  const {people, loading, error} = useSafety();
  return (
    <ProfileTheme>
      <ProfileScaffold title="Blocked people" onBack={navigation.goBack}>
        <DSText tone="muted">
          Blocked people's Circle feed posts are hidden. Nudges and reactions
          between you are stopped. Shared memberships and progress stay the
          same.
        </DSText>
        {loading ? (
          <DSText>Loading blocked people...</DSText>
        ) : error ? (
          <DSText tone="danger">
            Could not load blocked people. Check your connection and reopen this
            screen.
          </DSText>
        ) : !people.length ? (
          <DSText>You have not blocked anyone.</DSText>
        ) : (
          <DSSurface>
            {people.map(person => (
              <DSListRow
                key={person.uid}
                title={person.displayName}
                subtitle={person.handle ? `@${person.handle}` : undefined}
                accessibilityLabel={`Unblock ${person.displayName}`}
                onPress={() =>
                  Alert.alert(
                    `Unblock ${person.displayName}?`,
                    'Their posts and nudges can appear again.',
                    [
                      {text: 'Cancel', style: 'cancel'},
                      {
                        text: 'Unblock',
                        onPress: () => {
                          void setUserBlocked(person.uid, false).catch(() =>
                            Alert.alert(
                              'Could not unblock',
                              'Please try again.',
                            ),
                          );
                        },
                      },
                    ],
                  )
                }
              />
            ))}
          </DSSurface>
        )}
      </ProfileScaffold>
    </ProfileTheme>
  );
}

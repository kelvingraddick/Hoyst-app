import {CircularEmoji} from '../src/design/components/CircularEmoji';
import React from 'react';
import {
  Alert,
  Image,
  Linking,
  Pressable,
  Switch,
  Text,
  TextInput,
} from 'react-native';
import renderer, {act} from 'react-test-renderer';
import {EditProfileScreen} from '../src/features/settings/screens/EditProfileScreen';
import {
  NotificationSettingsScreen,
  SettingsScreen,
  AccountSettingsScreen,
  AppearanceSettingsScreen,
  AboutHoystScreen,
} from '../src/features/settings/screens/SettingsScreens';
import {ProfileScreen} from '../src/features/profile/screens/ProfileScreen';
import {ProfileShareScreen} from '../src/features/profile/screens/ProfileShareScreen';
import {
  normalizeProfileTint,
  getEarnedProfileMilestones,
  profileShareMessage,
} from '../src/features/profile/services/profile-personalization';
import type {UserProfile} from '../src/types/models';

const mockAvailability = jest.fn();
const mockUpdate = jest.fn();
const mockUpload = jest.fn();
const mockDelete = jest.fn();
const mockSignOut = jest.fn();
const mockPermission = jest.fn();
const mockNotificationUpdate = jest.fn();
const mockSetProfile = jest.fn();
const mockSetPreference = jest.fn();
const mockSetAppearance = jest.fn();
const mockShare = jest.fn();
const mockClearPendingAction = jest.fn();
const mockBeginAuthFlow = jest.fn();
const mockStartWizard = jest.fn();
const mockSetCurrentStep = jest.fn();
let mockGuard: {enabled: boolean; callback: (data: unknown) => void};
let mockUid = 'user-1';
let mockSessionStatus = 'authenticatedReady';
let mockProfile: UserProfile;
let mockOverview: Record<string, unknown>;
let mockDimensions = {width: 402, height: 874, scale: 3, fontScale: 1};
let mockNotifications = {
  tapInReminders: true,
  socialActivity: true,
  nudgePrompts: true,
  nudges: true,
  discovery: true,
  productUpdates: true,
};
jest.mock('react-native-linear-gradient', () => require('react-native').View);
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: require('react-native').View,
  useSafeAreaInsets: () => ({top: 62, bottom: 34, left: 0, right: 0}),
}));
jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => mockDimensions,
}));
jest.mock('@react-navigation/native', () => ({
  usePreventRemove: (enabled: boolean, callback: () => void) => {
    mockGuard = {enabled, callback};
  },
}));
jest.mock('../src/store/profile-store', () => ({
  useUserProfileStore: Object.assign(
    (select: (value: unknown) => unknown) => select({profile: mockProfile}),
    {getState: () => ({profile: mockProfile, setProfile: mockSetProfile})},
  ),
}));
jest.mock('../src/store/session-store', () => ({
  useSessionStore: Object.assign(
    (select: (value: unknown) => unknown) =>
      select({status: mockSessionStatus, user: {uid: mockUid}}),
    {
      getState: () => ({
        user: {uid: mockUid},
        status: mockSessionStatus,
        setGuest: jest.fn(),
        clearPendingAction: mockClearPendingAction,
        beginAuthFlow: mockBeginAuthFlow,
      }),
    },
  ),
}));
jest.mock('../src/store/settings-store', () => ({
  useSettingsStore: Object.assign(
    (select: (value: unknown) => unknown) => select({appearance: 'light'}),
    {
      getState: () => ({
        setNotificationPreference: mockSetPreference,
        setAppearancePreference: mockSetAppearance,
        setNotificationSettings: jest.fn(),
        reset: jest.fn(),
      }),
    },
  ),
}));
jest.mock('../src/store/onboarding-store', () => ({
  useOnboardingStore: {
    getState: () => ({
      reset: jest.fn(),
      markSeen: jest.fn(),
      startOnboardingWizard: mockStartWizard,
      setCurrentStep: mockSetCurrentStep,
    }),
  },
}));
jest.mock('../src/features/auth/services/account-service', () => ({
  checkProfileUsername: (...args: unknown[]) => mockAvailability(...args),
  updateProfileFields: (...args: unknown[]) => mockUpdate(...args),
  uploadProfileAvatar: (...args: unknown[]) => mockUpload(...args),
  deleteAccount: () => mockDelete(),
}));
jest.mock('../src/features/auth/services/auth-service', () => ({
  signOutOfHoyst: () => mockSignOut(),
}));
jest.mock('../src/lib/notifications', () => ({
  requestPushNotificationPermission: () => mockPermission(),
}));
jest.mock(
  '../src/features/settings/services/notification-settings-service',
  () => ({
    subscribeToNotificationSettings: ({
      onSettings,
    }: {
      onSettings: (value: unknown) => void;
    }) => {
      onSettings(mockNotifications);
      return jest.fn();
    },
    updateNotificationSettings: (...args: unknown[]) =>
      mockNotificationUpdate(...args),
  }),
);
jest.mock('../src/features/settings/services/app-info', () => ({
  getInstalledAppInfo: () => ({version: '1.0', build: '45'}),
}));
jest.mock('../src/features/auth/components/TimezonePicker', () => ({
  TimezonePicker: ({onChange}: {onChange: (value: string) => void}) =>
    require('react').createElement(require('react-native').Pressable, {
      testID: 'test-timezone',
      onPress: () => onChange('Europe/London'),
    }),
}));
jest.mock('react-native-image-picker', () => ({launchImageLibrary: jest.fn()}));
jest.mock('../src/features/profile/hooks/useProfileOverview', () => ({
  useProfileOverview: () => mockOverview,
}));
jest.mock('../src/features/check-in/services/tap-in-story-share', () => ({
  shareTapInStoryImage: (...args: unknown[]) => mockShare(...args),
}));
let screen: renderer.ReactTestRenderer;
const navigation = {
  goBack: jest.fn(),
  dispatch: jest.fn(),
  navigate: jest.fn(),
  getParent: () => ({
    navigate: navigation.navigate,
    getState: () => ({routeNames: ['Auth']}),
  }),
};
const mount = (Component: React.ComponentType<any>, params = {}) =>
  act(() => {
    screen = renderer.create(
      <Component navigation={navigation} route={{params}} />,
    );
  });
const input = (id: string) =>
  screen.root.findAllByType(TextInput).find(node => node.props.testID === id)!;
const button = (id: string) =>
  screen.root.findAllByType(Pressable).find(node => node.props.testID === id)!;
const text = () =>
  screen.root
    .findAllByType(Text)
    .map(node => node.props.children)
    .flat(Infinity)
    .filter(value => typeof value === 'string' || typeof value === 'number')
    .join(' ');
beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  mockUid = 'user-1';
  mockSessionStatus = 'authenticatedReady';
  mockProfile = {
    id: 'user-1',
    name: 'Kelvin',
    handle: 'kelvin',
    bio: 'Keeping steady.',
    timezone: 'UTC',
    onboardingStatus: 'complete',
  };
  mockDimensions = {width: 402, height: 874, scale: 3, fontScale: 1};
  mockAvailability.mockResolvedValue({handle: 'new_name', available: true});
  mockUpdate.mockResolvedValue({...mockProfile, handle: 'new_name'});
  mockPermission.mockResolvedValue(true);
  mockNotificationUpdate.mockResolvedValue({});
  mockDelete.mockResolvedValue({deleted: true});
  mockSignOut.mockResolvedValue(undefined);
  mockShare.mockResolvedValue({success: false});
  mockOverview = {
    profile: mockProfile,
    status: 'ready',
    stats: {
      personalStreakDays: 14,
      longestStreakDays: 28,
      totalTapIns: 186,
      activeCircleCount: 1,
      activePersonalCommitmentCount: 3,
    },
    progress: {
      totalXP: 340,
      level: 5,
      levelXP: 60,
      requiredXP: 70,
      flags: {earning: true},
      milestones: {streak_7: true},
    },
    momentumLabel: '86%',
    categories: ['fitness'],
    refresh: jest.fn(),
  };
});
afterEach(() => {
  act(() => screen?.unmount());
  jest.useRealTimers();
  jest.restoreAllMocks();
});
it('offers contextual onboarding and direct login from the guest Profile', () => {
  mockOverview = {status: 'guest'};
  mount(ProfileScreen);
  expect(text()).toContain('Get started');
  expect(text()).toContain(
    'Save your identity, build commitments, and celebrate the days you show up.',
  );
  expect(text()).toContain('Create your profile');
  expect(text()).toContain('Already a member?');
  expect(button('profile-share')).toBeUndefined();
  act(() => button('profile-settings').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('Settings');
  expect(
    screen.root.findByProps({testID: 'profile-guest-get-started-artwork'}).props
      .accessible,
  ).toBe(false);

  act(() => button('profile-get-started').props.onPress());
  expect(mockClearPendingAction).toHaveBeenCalledTimes(1);
  expect(mockBeginAuthFlow).toHaveBeenCalledTimes(1);
  expect(mockStartWizard).toHaveBeenCalledTimes(1);
  expect(navigation.navigate).toHaveBeenLastCalledWith('Auth', {
    screen: 'Welcome',
  });

  act(() => button('profile-log-in').props.onPress());
  expect(mockClearPendingAction).toHaveBeenCalledTimes(2);
  expect(mockBeginAuthFlow).toHaveBeenCalledTimes(2);
  expect(mockStartWizard).toHaveBeenCalledTimes(1);
  expect(navigation.navigate).toHaveBeenLastCalledWith('Auth', {
    screen: 'SignIn',
  });
});
it('keeps incomplete Profile on its finish-profile flow', () => {
  mockOverview = {status: 'incomplete'};
  mount(ProfileScreen);
  expect(text()).toContain('Complete your profile');
  expect(button('profile-log-in')).toBeUndefined();
  act(() => button('profile-get-started').props.onPress());
  expect(mockSetCurrentStep).toHaveBeenCalledWith('finishProfile');
  expect(mockStartWizard).not.toHaveBeenCalled();
  expect(navigation.navigate).toHaveBeenCalledWith('Auth', {
    screen: 'Welcome',
  });
});
it('keeps Profile loading without offering guest authentication actions', () => {
  mockOverview = {status: 'loading'};
  mount(ProfileScreen);
  expect(text()).toContain('Loading your profile');
  expect(button('profile-get-started')).toBeUndefined();
  expect(button('profile-log-in')).toBeUndefined();
  expect(button('profile-settings')).toBeUndefined();
});

it('shows guest settings without cached account identity or notifications', () => {
  mockSessionStatus = 'guest';
  // A matching cached profile must still be ignored after sign-out.
  mount(SettingsScreen);
  expect(button('settings-appearance')).toBeDefined();
  expect(button('settings-support')).toBeDefined();
  expect(button('settings-about')).toBeDefined();
  for (const id of [
    'settings-notifications',
    'settings-account',
    'settings-edit-profile',
    'settings-sign-out',
    'settings-delete-account',
  ]) {
    expect(button(id)).toBeUndefined();
  }
  expect(text()).not.toContain('@kelvin');
  act(() => button('settings-appearance').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('AppearanceSettings');
  act(() => button('settings-about').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('AboutHoyst');
});

it('keeps account settings and notifications available after sign-in', () => {
  mount(SettingsScreen);
  act(() => button('settings-notifications').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('NotificationSettings');
  act(() => button('settings-account').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('AccountSettings');
  mockSessionStatus = 'guest';
  act(() =>
    screen.update(
      <SettingsScreen navigation={navigation as never} route={{} as never} />,
    ),
  );
  expect(button('settings-account')).toBeUndefined();
  expect(button('settings-notifications')).toBeUndefined();
  expect(button('settings-edit-profile')).toBeUndefined();
  expect(button('settings-appearance')).toBeDefined();
});

it('saves guest appearance locally without account updates', () => {
  mockSessionStatus = 'guest';
  mount(AppearanceSettingsScreen);
  for (const appearance of ['light', 'dark', 'system']) {
    act(() => button(`appearance-${appearance}`).props.onPress());
    expect(mockSetAppearance).toHaveBeenLastCalledWith(appearance);
  }
  expect(mockUpdate).not.toHaveBeenCalled();
  expect(mockNotificationUpdate).not.toHaveBeenCalled();
});

it('opens guest support and shows About information without an account', async () => {
  mockSessionStatus = 'guest';
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  mount(SettingsScreen);
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  await act(async () => button('settings-support').props.onPress());
  expect(alert).toHaveBeenLastCalledWith(
    'Get help / Report a problem',
    expect.stringContaining('@kg.codes'),
    expect.any(Array),
  );
  const choices = alert.mock.calls.at(-1)![2]!;
  await act(async () => {
    await choices.find(choice => choice.text === 'Email Hoyst')!.onPress?.();
  });
  expect(openURL).toHaveBeenLastCalledWith(
    expect.stringMatching(
      /^mailto:development@wavelinkllc.com\?subject=Hoyst%20support/,
    ),
  );
  expect(button('settings-feature-request')).toBeTruthy();
  act(() => screen.unmount());
  mount(AboutHoystScreen);
  expect(text()).toContain('Version');
  expect(text()).toContain('1.0');
  expect(text()).toContain('45');
  expect(text()).toContain('hoyst.app');
});
it('defaults missing tint and lists only saved milestone awards', () => {
  expect(normalizeProfileTint(undefined)).toBe('green');
  expect(normalizeProfileTint('red')).toBe('green');
  expect(normalizeProfileTint('purple')).toBe('purple');
  expect(
    getEarnedProfileMilestones({
      milestones: {streak_7: true, streak_30: false, unknown: true},
    }).map(item => item.id),
  ).toEqual(['streak_7']);
});
it('normalizes username checks, saves tint and identity, and retains the draft on a collision', async () => {
  mount(EditProfileScreen);
  act(() => {
    input('edit-profile-username').props.onChangeText(' @New_NAME ');
    button('profile-tint-purple').props.onPress();
  });
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
  expect(mockAvailability).toHaveBeenCalledWith('new_name');
  mockUpdate.mockRejectedValueOnce(
    new Error('That username is already taken.'),
  );
  await act(async () => {
    button('edit-profile-save').props.onPress();
  });
  expect(mockUpdate).toHaveBeenCalledWith(
    expect.objectContaining({handle: 'new_name', profileTint: 'purple'}),
  );
  expect(input('edit-profile-username').props.value).toBe(' @New_NAME ');
  expect(text()).toContain('That username is already taken.');
  expect(navigation.goBack).not.toHaveBeenCalled();
  expect(mockSetProfile).not.toHaveBeenCalled();
  await act(async () => {
    button('edit-profile-save').props.onPress();
  });
  expect(mockSetProfile).toHaveBeenCalled();
  expect(navigation.goBack).toHaveBeenCalled();
});
it('ignores an older availability response and confirms before discarding edits', async () => {
  let resolve!: (value: unknown) => void;
  mockAvailability.mockImplementationOnce(
    () =>
      new Promise(done => {
        resolve = done;
      }),
  );
  mount(EditProfileScreen);
  act(() => input('edit-profile-username').props.onChangeText('first_name'));
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
  act(() => input('edit-profile-username').props.onChangeText('second_name'));
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
  await act(async () => {
    resolve({available: false});
  });
  expect(text()).not.toContain('That username is already taken.');
  const alert = jest.spyOn(Alert, 'alert');
  expect(mockGuard.enabled).toBe(true);
  act(() => mockGuard.callback({data: {action: {type: 'GO_BACK'}}}));
  expect(alert).toHaveBeenCalledWith(
    'Discard changes?',
    expect.any(String),
    expect.any(Array),
  );
  expect(navigation.dispatch).not.toHaveBeenCalled();
});
it.each([8, 15])('accepts a %i MB profile photo', async sizeMb => {
  const {launchImageLibrary} = require('react-native-image-picker');
  launchImageLibrary.mockResolvedValue({
    assets: [{uri: 'file:///photo.jpg', fileSize: sizeMb * 1024 * 1024}],
  });
  mount(EditProfileScreen);
  await act(async () => {
    button('edit-profile-photo').props.onPress();
  });
  await act(async () => {
    button('edit-profile-save').props.onPress();
  });
  expect(mockUpload).toHaveBeenCalledWith({
    uid: 'user-1',
    uri: 'file:///photo.jpg',
    versioned: true,
  });
});
it('keeps the selected photo when a replacement exceeds 15 MB', async () => {
  const {launchImageLibrary} = require('react-native-image-picker');
  launchImageLibrary
    .mockResolvedValueOnce({
      assets: [{uri: 'file:///photo.jpg', fileSize: 8 * 1024 * 1024}],
    })
    .mockResolvedValueOnce({
      assets: [{uri: 'file:///too-large.jpg', fileSize: 15 * 1024 * 1024 + 1}],
    });
  mount(EditProfileScreen);
  await act(async () => {
    button('edit-profile-photo').props.onPress();
  });
  await act(async () => {
    button('edit-profile-photo').props.onPress();
  });
  expect(text()).toContain('Choose a profile photo that is 15 MB or smaller.');
  await act(async () => {
    button('edit-profile-save').props.onPress();
  });
  expect(mockUpload).toHaveBeenCalledWith({
    uid: 'user-1',
    uri: 'file:///photo.jpg',
    versioned: true,
  });
});
it('retains a selected photo on save failure and uses a versioned upload', async () => {
  const {launchImageLibrary} = require('react-native-image-picker');
  launchImageLibrary.mockResolvedValue({assets: [{uri: 'file:///photo.jpg'}]});
  mockUpload.mockResolvedValue('https://example.com/new.jpg');
  mockUpdate.mockRejectedValueOnce(new Error('Offline'));
  mount(EditProfileScreen);
  await act(async () => {
    button('edit-profile-photo').props.onPress();
  });
  await act(async () => {
    button('edit-profile-save').props.onPress();
  });
  expect(mockUpload).toHaveBeenCalledWith({
    uid: 'user-1',
    uri: 'file:///photo.jpg',
    versioned: true,
  });
  expect(
    screen.root
      .findAllByType(Image)
      .some(node => node.props.source?.uri === 'file:///photo.jpg'),
  ).toBe(true);
  expect(text()).toContain('Offline');
});
it('does not apply an in-flight save to a switched account', async () => {
  let resolve!: (value: unknown) => void;
  mockUpdate.mockImplementationOnce(
    () =>
      new Promise(done => {
        resolve = done;
      }),
  );
  mount(EditProfileScreen);
  act(() => input('edit-profile-name').props.onChangeText('Updated'));
  await act(async () => {
    button('edit-profile-save').props.onPress();
  });
  mockUid = 'different';
  await act(async () => {
    resolve({...mockProfile, name: 'Updated'});
  });
  expect(mockSetProfile).not.toHaveBeenCalled();
  expect(navigation.goBack).not.toHaveBeenCalled();
});
it('rolls back a failed notification preference and retains all six controls', async () => {
  mockNotificationUpdate.mockRejectedValueOnce(new Error('Offline'));
  mount(NotificationSettingsScreen);
  expect(screen.root.findAllByType(Switch)).toHaveLength(6);
  await act(async () => {
    screen.root.findAllByType(Switch)[0].props.onValueChange(false);
  });
  expect(screen.root.findAllByType(Switch)[0].props.value).toBe(true);
  expect(mockSetPreference).toHaveBeenLastCalledWith('tapInReminders', true);
  expect(text()).toContain('Offline');
});
it('requires system permission before enabling notifications', async () => {
  mockNotifications = {...mockNotifications, tapInReminders: false};
  mockPermission.mockResolvedValueOnce(false);
  mount(NotificationSettingsScreen);
  await act(async () => {
    screen.root.findAllByType(Switch)[0].props.onValueChange(true);
  });
  expect(mockNotificationUpdate).not.toHaveBeenCalled();
  expect(screen.root.findAllByType(Switch)[0].props.value).toBe(false);
  expect(text()).toContain('Allow Hoyst notifications');
  mockNotifications = {...mockNotifications, tapInReminders: true};
});
it('routes profile actions and does not show missing data as zero', () => {
  mount(ProfileScreen);
  expect(button('profile-share').props.accessibilityLabel).toBe(
    'Share profile',
  );
  act(() => button('profile-share').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('ProfileShare');
  expect(button('profile-edit').props.accessibilityLabel).toBe('Edit profile');
  act(() => button('profile-edit').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('EditProfile');
  expect(button('profile-edit-photo').props.accessibilityLabel).toBe(
    'Edit profile photo',
  );
  act(() => button('profile-edit-photo').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('EditProfile', {
    focusPhoto: true,
  });
  act(() => button('profile-settings').props.onPress());
  expect(navigation.navigate).toHaveBeenLastCalledWith('Settings');
  act(() => {
    screen.unmount();
  });
  mockOverview = {
    ...mockOverview,
    stats: undefined,
    progress: undefined,
    momentumLabel: undefined,
    error: 'Offline',
  };
  mount(ProfileScreen);
  expect(text()).not.toContain('0 Tap Ins');
  expect(text()).not.toContain('0 days');
  expect(text()).toContain('Offline');
});
it('waits for the avatar and complete data before exporting the preview invitation', async () => {
  mockProfile.avatarUrl = 'https://example.com/avatar.jpg';
  mount(ProfileShareScreen);
  expect(button('profile-share-export').props.accessibilityState.disabled).toBe(
    true,
  );
  act(() =>
    screen.root
      .findAllByType(Image)
      .find(node => node.props.source?.uri === mockProfile.avatarUrl)!
      .props.onLoadEnd(),
  );
  expect(button('profile-share-export').props.accessibilityState.disabled).toBe(
    false,
  );
  await act(async () => {
    button('profile-share-export').props.onPress();
  });
  expect(mockShare).toHaveBeenCalledWith(
    expect.anything(),
    profileShareMessage,
    expect.any(Function),
  );
});
it('uses current username for deletion and requires sign-out confirmation', async () => {
  mockProfile.handle = 'renamed';
  mount(SettingsScreen);
  const alert = jest.spyOn(Alert, 'alert');
  act(() => button('settings-sign-out').props.onPress());
  expect(mockSignOut).not.toHaveBeenCalled();
  expect(alert).toHaveBeenCalledWith(
    'Sign out?',
    expect.any(String),
    expect.any(Array),
  );
  act(() => button('settings-delete-account').props.onPress());
  act(() => input('delete-account-username').props.onChangeText('kelvin'));
  expect(
    button('delete-account-confirm').props.accessibilityState.disabled,
  ).toBe(true);
  act(() => input('delete-account-username').props.onChangeText('@renamed'));
  expect(
    button('delete-account-confirm').props.accessibilityState.disabled,
  ).toBe(false);
  await act(async () => button('delete-account-confirm').props.onPress());
  expect(mockDelete).toHaveBeenCalledTimes(1);
});

it('saves timezone through the account callable and keeps a failed selection', async () => {
  mount(AccountSettingsScreen);
  act(() => button('test-timezone').props.onPress());
  mockUpdate.mockRejectedValueOnce(new Error('Timezone save failed'));
  await act(async () =>
    screen.root
      .findAllByType(Pressable)
      .find(node => node.props.accessibilityLabel === 'Save timezone')!
      .props.onPress(),
  );
  expect(mockUpdate).toHaveBeenCalledWith({timezone: 'Europe/London'});
  expect(text()).toContain('Timezone save failed');
  expect(mockSetProfile).not.toHaveBeenCalled();
});

it('targets the photo picker from the pencil and leaves the form unchanged on cancellation', async () => {
  const {launchImageLibrary} = require('react-native-image-picker');
  launchImageLibrary.mockResolvedValue({didCancel: true});
  mount(EditProfileScreen, {focusPhoto: true});
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
  expect(launchImageLibrary).toHaveBeenCalledTimes(1);
  expect(input('edit-profile-name').props.value).toBe('Kelvin');
  expect(button('edit-profile-save').props.accessibilityState.disabled).toBe(
    true,
  );
  expect(mockUpdate).not.toHaveBeenCalled();
});
it('retries an availability failure without clearing the username draft', async () => {
  mockAvailability.mockRejectedValueOnce(new Error('Availability offline'));
  mount(EditProfileScreen);
  act(() => input('edit-profile-username').props.onChangeText('new_name'));
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
  expect(button('edit-profile-save').props.accessibilityState.disabled).toBe(
    true,
  );
  act(() =>
    screen.root
      .findAllByType(Pressable)
      .find(node => node.props.accessibilityLabel === 'Check username again')!
      .props.onPress(),
  );
  await act(async () => {
    jest.advanceTimersByTime(350);
  });
  expect(input('edit-profile-username').props.value).toBe('new_name');
  expect(button('edit-profile-save').props.accessibilityState.disabled).toBe(
    false,
  );
  expect(mockAvailability).toHaveBeenCalledTimes(2);
});

it('uses decorative emoji in Profile and share stats but preserves every Settings icon', () => {
  mount(ProfileScreen);
  expect(screen.root.findAllByType(CircularEmoji).length).toBeGreaterThan(0);
  act(() => screen.unmount());
  mount(ProfileShareScreen);
  expect(
    screen.root.findAllByType(CircularEmoji).map(node => node.props.kind),
  ).toEqual(expect.arrayContaining(['streak', 'momentum', 'tapIns']));
  for (const Component of [
    SettingsScreen,
    NotificationSettingsScreen,
    AccountSettingsScreen,
  ]) {
    act(() => screen.unmount());
    mount(Component);
    expect(screen.root.findAllByType(CircularEmoji)).toHaveLength(0);
  }
});

it.each(['guest', 'authenticatedReady'])(
  'opens legal links with session=%s and handles link failure',
  async status => {
    mockSessionStatus = status;
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
    mount(SettingsScreen);
    await act(async () => button('settings-privacy').props.onPress());
    expect(openURL).toHaveBeenLastCalledWith('https://hoyst.app/privacy');
    await act(async () => button('settings-terms').props.onPress());
    expect(openURL).toHaveBeenLastCalledWith('https://hoyst.app/terms');
    openURL.mockRejectedValueOnce(new Error('offline'));
    const alert = jest.spyOn(Alert, 'alert');
    await act(async () => button('settings-privacy').props.onPress());
    expect(alert).toHaveBeenCalledWith(
      'Could not open page',
      expect.stringContaining('https://hoyst.app/privacy'),
    );
  },
);

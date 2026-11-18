const mockCaptureRef = jest.fn();
const mockReleaseCapture = jest.fn();
const mockShareOpen = jest.fn();
const mockShareSingle = jest.fn();
const mockCopyImage = jest.fn();

jest.mock('react-native-view-shot', () => ({
  captureRef: (...args: unknown[]) => mockCaptureRef(...args),
  releaseCapture: (...args: unknown[]) => mockReleaseCapture(...args),
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: (...args: unknown[]) => mockShareOpen(...args),
    shareSingle: (...args: unknown[]) => mockShareSingle(...args),
    Social: {
      INSTAGRAM_STORIES: 'instagramstories',
      SNAPCHAT: 'snapchat',
    },
  },
}));

import {
  buildTapInStoryShareData,
  captureTapInStoryImage,
  canShareTapInStory,
  copyTapInStoryImageToClipboard,
  getAvailableTapInStoryTemplates,
  getTapInStoryClipboardText,
  setTapInStoryShareNativeModuleAvailabilityForTests,
  shareTapInStoryImage,
  shareTapInStoryToInstagram,
  shareTapInStoryToSnapchat,
} from '../src/features/check-in/services/tap-in-story-share';
import type {RefObject} from 'react';
import {NativeModules, PixelRatio, Platform} from 'react-native';
import type {CircleProgressSummary} from '../src/shared/circle-progress';
import type {CircleDetailModel} from '../src/types/models';

const detail = {
  activity: [],
  category: 'Wellness',
  completionRate: 82,
  commitmentLabel: 'Commitment: Move for 20 minutes',
  commitment: 'Move for 20 minutes',
  commitmentCadence: 'daily',
  id: 'circle-1',
  inviteUrl: 'https://hoyst.app/invite/circle-1',
  maxSize: 12,
  memberCount: 7,
  members: [],
  monthProgress: [],
  periodTapInCount: 23,
  progressPercent: 82,
  progressLabel: 'Today · 82%',
  remainingCheckIns: 1,
  state: 'active',
  streakDays: 6,
  streakLabel: '6 day streak',
  title: 'Morning Movers',
  viewerHasCheckedIn: true,
} satisfies CircleDetailModel;

describe('Tap In story sharing', () => {
  it('releases an export and does not open the sheet if its account changes during capture', async () => {
    const ref = {current: {}} as RefObject<never>;
    await expect(
      shareTapInStoryImage(ref, 'Join me on Hoyst', () => false),
    ).rejects.toThrow('Your account changed');
    expect(mockShareOpen).not.toHaveBeenCalled();
    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });
  beforeEach(() => {
    mockCaptureRef.mockReset();
    mockReleaseCapture.mockReset();
    mockShareOpen.mockReset();
    mockShareSingle.mockReset();
    mockCopyImage.mockReset();
    mockCaptureRef.mockResolvedValue('file:///tmp/hoyst-story.png');
    mockShareOpen.mockResolvedValue({message: 'shared', success: true});
    mockShareSingle.mockResolvedValue({message: 'shared', success: true});
    mockCopyImage.mockResolvedValue(true);
    NativeModules.HoystClipboardImage = {
      copyImage: (...args: unknown[]) => mockCopyImage(...args),
    };
    setTapInStoryShareNativeModuleAvailabilityForTests(true);
  });

  afterEach(() => {
    delete NativeModules.HoystClipboardImage;
    setTapInStoryShareNativeModuleAvailabilityForTests(undefined);
  });

  it('shows story sharing for completed Tap Ins but not skips', () => {
    expect(canShareTapInStory('done')).toBe(true);
    expect(canShareTapInStory('partial')).toBe(true);
    expect(canShareTapInStory('failed')).toBe(true);
    expect(canShareTapInStory(undefined)).toBe(true);
    expect(canShareTapInStory('skip')).toBe(false);
  });

  it('builds story data with invite CTA and attached Tap In details', () => {
    const story = buildTapInStoryShareData({
      detail,
      photoUri: 'file:///tmp/proof.jpg',
    });

    expect(story).toEqual(
      expect.objectContaining({
        circleTitle: 'Morning Movers',
        category: 'Wellness',
        ctaLabel: 'Join this Circle on Hoyst',
        commitment: 'Move for 20 minutes',
        hasInviteUrl: true,
        inviteUrl: 'https://hoyst.app/invite/circle-1',
        memberCount: 7,
        members: [],
        photoUri: 'file:///tmp/proof.jpg',
        personalProgress: expect.objectContaining({
          value: 'Progress unavailable',
        }),
      }),
    );
    expect(story).not.toHaveProperty('totalTapIns');
    expect(story).not.toHaveProperty('dailyStreakAvailable');
  });

  const summary = (
    cadence: 'daily' | 'weekly' | 'monthly',
    count = 3,
  ): CircleProgressSummary => ({
    version: 2,
    revision: 'v1',
    asOfDateKey: '2026-10-17',
    cadence,
    period: {key: '2026-10-12', start: '2026-10-12', end: '2026-10-18'},
    progress: {covered: 2, required: 4, outcome: 'open'},
    streak: {
      count,
      unit:
        cadence === 'daily' ? 'day' : cadence === 'weekly' ? 'week' : 'month',
      availability: 'ready',
    },
  });

  it.each(['daily', 'weekly', 'monthly'] as const)(
    'uses %s commitment progress and streak units',
    cadence => {
      const story = buildTapInStoryShareData({
        detail,
        tapIn: {dateKey: '2026-10-17', status: 'done'},
        context: {
          tapIn: {dateKey: '2026-10-17', status: 'done'},
          progress: {viewer: summary(cadence, 0), group: summary(cadence)},
        },
      });
      expect(story.personalProgress.value).toBe('2 of 4');
      expect(story.personalProgress.unitLabel).toBe('Tap Ins');
      expect(story.personalProgress).not.toHaveProperty('fraction');
      expect(story.personalProgress.streak).toBe(
        `0 ${
          cadence === 'daily'
            ? 'days'
            : cadence === 'weekly'
            ? 'weeks'
            : 'months'
        }`,
      );
      expect(story.personalProgress.streakLabel).toBe(
        `0-${
          cadence === 'daily' ? 'day' : cadence === 'weekly' ? 'week' : 'month'
        } streak`,
      );
      expect(story.groupProgress?.value).toBe('2 of 4 members met goal');
      expect(story.dateLabel).toBe('Oct 17, 2026');
      expect(story.headerLabel).toBe(
        'I tapped in with my accountability circle.',
      );
    },
  );

  it('omits group information and invitations for a personal Circle', () => {
    const story = buildTapInStoryShareData({
      detail: {...detail, circleMode: 'personal'},
    });
    expect(story.groupProgress).toBeUndefined();
    expect(story.members).toEqual([]);
    expect(story.inviteUrl).toBeUndefined();
    expect(story.ctaLabel).toBe('Tapped in on Hoyst');
    expect(story.headerLabel).toContain(
      'I tapped in on my personal commitment.',
    );
  });

  it.each([
    ['build', {targetValue: 20}, 'partial', 'Partial'],
    ['limit', {maximumValue: 20}, 'failed', 'Goal not met'],
    ['limit', {minimumValue: 10, maximumValue: 20}, 'done', 'Goal met'],
  ] as const)(
    'formats %s quantities and status',
    (commitmentType, goal, status, statusLabel) => {
      const story = buildTapInStoryShareData({
        detail: {
          ...detail,
          commitmentType,
          buildTrackingMode:
            commitmentType === 'limit' ? 'confirmation' : 'quantity',
        },
        tapIn: {
          dateKey: '2026-10-17',
          currentValue: 12,
          unitLabel: 'pages',
          status,
          ...goal,
        },
      });
      expect(story.result).not.toHaveProperty('goalLabel');
      expect(story.result).toEqual({
        quantityLabel: `${commitmentType === 'build' ? '+' : ''}12 pages`,
        statusLabel,
      });
    },
  );

  it('uses completion status alone for confirmation entries and omits unused share metadata', () => {
    const story = buildTapInStoryShareData({
      detail,
      tapIn: {dateKey: '2026-10-17', status: 'done'},
    });
    expect(story.result).toEqual({
      quantityLabel: undefined,
      statusLabel: 'Goal met',
    });
    expect(story).not.toHaveProperty('note');
    expect(story).not.toHaveProperty('activity');
    expect(story.result).not.toHaveProperty('goalLabel');
  });

  it('does not invent a quantity target when the saved goal is unavailable', () => {
    const story = buildTapInStoryShareData({
      detail: {...detail, buildTrackingMode: 'quantity'},
      tapIn: {
        dateKey: '2026-10-17',
        status: 'partial',
        currentValue: 12,
        unitLabel: 'pages',
      },
    });
    expect(story.result.quantityLabel).toBe('+12 pages');
    expect(story.result).not.toHaveProperty('goalLabel');
  });

  it('labels progress with its actual dates when sharing an older tap-in', () => {
    const story = buildTapInStoryShareData({
      detail,
      context: {
        tapIn: {dateKey: '2026-09-30'},
        progress: {viewer: summary('weekly')},
      },
    });
    expect(story.personalProgress.periodLabel).toBe('Oct 12 to Oct 18, 2026');
  });

  it('does not replace unavailable or neutral progress with invented counts', () => {
    const unknown = summary('weekly');
    unknown.progress.outcome = 'unknown';
    unknown.streak = {count: null, unit: 'week', availability: 'recalculating'};
    const story = buildTapInStoryShareData({
      context: {
        tapIn: {dateKey: '2026-10-17'},
        progress: {
          viewer: unknown,
          group: {
            ...summary('weekly'),
            progress: {covered: 0, required: 0, outcome: 'neutral'},
          },
        },
      },
    });
    expect(story.personalProgress.streakLabel).toBeUndefined();
    expect(story.personalProgress.value).toBe('Progress unavailable');
    expect(story.personalProgress).not.toHaveProperty('fraction');
    expect(story.groupProgress?.value).toBe('No eligible goal');
  });

  it.each(['avoid', 'build'] as const)(
    'omits stale quantities for %s confirmation goals',
    commitmentType => {
      const story = buildTapInStoryShareData({
        detail: {...detail, commitmentType, buildTrackingMode: 'confirmation'},
        tapIn: {
          dateKey: '2026-11-05',
          status: 'done',
          currentValue: 1,
          unitLabel: 'units',
        },
      });
      expect(story.result.quantityLabel).toBeUndefined();
      expect(story.result.statusLabel).toBe('Goal met');
    },
  );

  it('previews five active members and leaves the remaining count for overflow', () => {
    const members = Array.from({length: 8}, (_, i) => ({
      id: String(i),
      name: `Member ${i}`,
      initials: String(i),
      state: 'done' as const,
    }));
    const story = buildTapInStoryShareData({
      detail: {
        ...detail,
        memberCount: 12,
        members: [
          {...members[0], id: 'pending', membershipStatus: 'pending'},
          ...members,
        ],
      },
    });
    expect(story.members.map(member => member.id)).toEqual([
      '0',
      '1',
      '2',
      '3',
      '4',
    ]);
    expect(story.memberCount - story.members.length).toBe(7);
  });

  it('returns the two share templates whether or not a Tap In photo exists', () => {
    const storyWithPhoto = buildTapInStoryShareData({
      detail,
      photoUri: 'file:///tmp/proof.jpg',
    });
    const storyWithoutPhoto = buildTapInStoryShareData({detail});

    expect(getAvailableTapInStoryTemplates(storyWithPhoto)).toEqual([
      'tapInMoment',
      'transparentOverlay',
    ]);
    expect(getAvailableTapInStoryTemplates(storyWithoutPhoto)).toEqual([
      'tapInMoment',
      'transparentOverlay',
    ]);
  });

  it('builds clean clipboard text with the invite link on its own line', () => {
    const story = buildTapInStoryShareData({detail});

    expect(getTapInStoryClipboardText(story)).toBe(
      'I tapped in with Morning Movers on Hoyst.\nhttps://hoyst.app/invite/circle-1',
    );
  });

  it('uses a Hoyst fallback CTA when no invite URL is available', () => {
    const story = buildTapInStoryShareData({
      detail: {...detail, inviteUrl: undefined},
    });

    expect(story.hasInviteUrl).toBe(false);
    expect(story.inviteUrl).toBeUndefined();
    expect(story.ctaLabel).toBe('Tap in with Hoyst');
    expect(story).not.toHaveProperty('note');
    expect(story.shareMessage).toBe(
      'I tapped in with Morning Movers on Hoyst.',
    );
  });

  it.each([
    ['ios', 2, 540, 960],
    ['ios', 3, 360, 640],
    ['android', 2, 1080, 1920],
    ['android', 3, 1080, 1920],
  ] as const)(
    'requests exact pixels on %s at density %s',
    async (platform, density, width, height) => {
      const originalPlatform = Platform.OS;
      const densitySpy = jest.spyOn(PixelRatio, 'get').mockReturnValue(density);
      Object.defineProperty(Platform, 'OS', {
        configurable: true,
        value: platform,
      });
      try {
        await captureTapInStoryImage({current: {}} as RefObject<never>);
        expect(mockCaptureRef).toHaveBeenLastCalledWith(
          expect.anything(),
          expect.objectContaining({width, height}),
        );
      } finally {
        Object.defineProperty(Platform, 'OS', {
          configurable: true,
          value: originalPlatform,
        });
        densitySpy.mockRestore();
      }
    },
  );

  it('captures, shares, and releases the temporary story image', async () => {
    const ref = {current: {}} as RefObject<never>;

    await shareTapInStoryImage(ref, 'Story message');

    expect(mockCaptureRef).toHaveBeenCalledWith(ref, {
      format: 'png',
      height: 1920 / (Platform.OS === 'ios' ? PixelRatio.get() : 1),
      quality: 1,
      result: 'tmpfile',
      width: 1080 / (Platform.OS === 'ios' ? PixelRatio.get() : 1),
    });
    expect(mockShareOpen).toHaveBeenCalledWith({
      failOnCancel: false,
      message: 'Story message',
      type: 'image/png',
      url: 'file:///tmp/hoyst-story.png',
    });
    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });

  it('captures, copies, and releases the temporary story image for clipboard', async () => {
    const ref = {current: {}} as RefObject<never>;

    await copyTapInStoryImageToClipboard(ref);

    expect(mockCaptureRef).toHaveBeenCalledWith(ref, {
      format: 'png',
      height: 1920 / (Platform.OS === 'ios' ? PixelRatio.get() : 1),
      quality: 1,
      result: 'tmpfile',
      width: 1080 / (Platform.OS === 'ios' ? PixelRatio.get() : 1),
    });
    expect(mockCopyImage).toHaveBeenCalledWith('file:///tmp/hoyst-story.png');
    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });

  it('forwards and releases raw iOS temporary image paths for clipboard', async () => {
    const ref = {current: {}} as RefObject<never>;
    mockCaptureRef.mockResolvedValue('/tmp/hoyst-story.png');

    await copyTapInStoryImageToClipboard(ref);

    expect(mockCopyImage).toHaveBeenCalledWith('/tmp/hoyst-story.png');
    expect(mockReleaseCapture).toHaveBeenCalledWith('/tmp/hoyst-story.png');
  });

  it('shares generated story images directly to Instagram Stories', async () => {
    const ref = {current: {}} as RefObject<never>;

    await shareTapInStoryToInstagram({
      appId: 'instagram-app-id',
      inviteUrl: detail.inviteUrl,
      message: 'Story message',
      storyCardRef: ref,
      templateId: 'tapInMoment',
    });

    expect(mockShareSingle).toHaveBeenCalledWith({
      appId: 'instagram-app-id',
      attributionURL: detail.inviteUrl,
      backgroundImage: 'file:///tmp/hoyst-story.png',
      linkText: 'Join this Circle on Hoyst',
      linkUrl: detail.inviteUrl,
      social: 'instagramstories',
    });
    expect(mockShareOpen).not.toHaveBeenCalled();
    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });

  it('shares transparent stats to Instagram Stories as a sticker image', async () => {
    const ref = {current: {}} as RefObject<never>;

    await shareTapInStoryToInstagram({
      appId: 'instagram-app-id',
      inviteUrl: undefined,
      message: 'Story message',
      storyCardRef: ref,
      templateId: 'transparentOverlay',
    });

    expect(mockShareSingle).toHaveBeenCalledWith({
      appId: 'instagram-app-id',
      attributionURL: undefined,
      backgroundBottomColor: '#000000',
      backgroundTopColor: '#000000',
      linkText: undefined,
      linkUrl: undefined,
      social: 'instagramstories',
      stickerImage: 'file:///tmp/hoyst-story.png',
    });
    expect(mockShareOpen).not.toHaveBeenCalled();
  });

  it('shares captured story images directly to Snapchat', async () => {
    const ref = {current: {}} as RefObject<never>;

    await shareTapInStoryToSnapchat({
      inviteUrl: detail.inviteUrl,
      message: 'Story message',
      storyCardRef: ref,
      templateId: 'tapInMoment',
    });

    expect(mockShareSingle).toHaveBeenCalledWith({
      message: 'Story message',
      social: 'snapchat',
      type: 'image/png',
      url: 'file:///tmp/hoyst-story.png',
    });
    expect(mockShareOpen).not.toHaveBeenCalled();
    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });

  it('falls back to the generic share sheet when Instagram app id is missing', async () => {
    const ref = {current: {}} as RefObject<never>;

    await shareTapInStoryToInstagram({
      appId: '',
      inviteUrl: detail.inviteUrl,
      message: 'Story message',
      storyCardRef: ref,
      templateId: 'tapInMoment',
    });

    expect(mockShareSingle).not.toHaveBeenCalled();
    expect(mockShareOpen).toHaveBeenCalledWith({
      failOnCancel: false,
      message: 'Story message',
      type: 'image/png',
      url: 'file:///tmp/hoyst-story.png',
    });
    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });

  it('releases the temporary image if sharing fails', async () => {
    const ref = {current: {}} as RefObject<never>;
    mockShareOpen.mockRejectedValue(new Error('share failed'));

    await expect(shareTapInStoryImage(ref, 'Story message')).rejects.toThrow(
      'share failed',
    );

    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });

  it('releases the temporary image if copying to clipboard fails', async () => {
    const ref = {current: {}} as RefObject<never>;
    mockCopyImage.mockRejectedValue(new Error('copy failed'));

    await expect(copyTapInStoryImageToClipboard(ref)).rejects.toThrow(
      'copy failed',
    );

    expect(mockReleaseCapture).toHaveBeenCalledWith(
      'file:///tmp/hoyst-story.png',
    );
  });
});

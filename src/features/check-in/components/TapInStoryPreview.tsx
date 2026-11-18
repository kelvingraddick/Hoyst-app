import React, {useEffect, useRef, useState} from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  circlePeriodForDate,
  type CircleProgressSummary,
} from '../../../shared/circle-progress';
import type {TapInStoryMoment} from '../services/tap-in-story-context';
import {
  buildTapInStoryShareData,
  captureTapInStoryImage,
} from '../services/tap-in-story-share';
import {TapInStoryTemplateCard} from './TapInStoryShareCard';

/** Local fixtures for inspecting actual native cards and their PNG exports. */
export function TapInStoryPreview({
  mode,
  onClose,
}: {
  mode: string;
  onClose: () => void;
}) {
  const {width, height} = useWindowDimensions();
  const ref = useRef<View>(null);
  const [exportUri, setExportUri] = useState('Preparing PNG…');
  const [ready, setReady] = useState(!mode.includes('photo'));
  const long = mode.includes('long');
  const personal = mode.includes('personal');
  const movement = mode.includes('movement');
  const limit = mode.includes('limit');
  const avoid = mode.includes('avoid');
  const many = movement || mode.includes('many');
  const unknown = mode.includes('unknown');
  const cadence = mode.includes('monthly')
    ? 'monthly'
    : mode.includes('daily') || limit
    ? 'daily'
    : 'weekly';
  const unit =
    cadence === 'daily' ? 'day' : cadence === 'monthly' ? 'month' : 'week';
  const confirmation = mode.includes('confirmation') || avoid;
  const templateId = mode.includes('transparent')
    ? 'transparentOverlay'
    : 'tapInMoment';
  const tapIn: TapInStoryMoment = {
    dateKey: '2026-11-05',
    status:
      confirmation || movement || limit
        ? 'done'
        : mode.includes('failed')
        ? 'failed'
        : 'partial',
    ...(!confirmation
      ? {
          currentValue: mode.includes('large')
            ? 12345.5
            : movement
            ? 45
            : limit
            ? 25
            : 12,
          targetValue: movement ? 45 : 20,
          unitLabel: mode.includes('large')
            ? 'minutes of focused practice'
            : movement || limit
            ? 'min'
            : 'pages',
        }
      : {}),
  };
  const progress: CircleProgressSummary = {
    version: 2,
    revision: 'fixture',
    asOfDateKey: tapIn.dateKey,
    cadence,
    period: circlePeriodForDate(tapIn.dateKey, cadence),
    progress: {covered: 2, required: 4, outcome: 'open'},
    streak: {
      count: movement ? 4 : limit ? 6 : avoid ? 2 : 3,
      unit,
      availability: 'ready',
    },
  };
  const story = buildTapInStoryShareData({
    detail: {
      category: movement ? 'Fitness' : limit || avoid ? 'Wellness' : 'Learning',
      circleMode: personal ? 'personal' : 'group',
      title: movement
        ? 'Making time for movement before the workday begins, one morning at a time'
        : limit
        ? 'Less scrolling, more living'
        : avoid
        ? 'No caffeine after lunch'
        : long
        ? 'A wonderfully long Circle title for everyday readers'
        : 'A little reading, every day',
      commitment: long
        ? 'Read something worthwhile and make steady progress through the books we have been meaning to finish together.'
        : 'Read 20 pages, 4 times a week',
      commitmentType: avoid ? 'avoid' : limit ? 'limit' : 'build',
      buildTrackingMode: confirmation ? 'confirmation' : 'quantity',
      commitmentCadence: cadence,
      inviteUrl: 'https://hoyst.app/join/preview',
      memberCount: many ? 12 : limit ? 2 : mode.includes('reading') ? 3 : 8,
      members: [
        {
          id: 'a',
          name: limit ? 'Krish' : 'Avery',
          initials: limit ? 'KR' : 'AV',
          state: 'done',
        },
        {
          id: 'b',
          name: limit ? 'Shay' : 'Casey',
          initials: limit ? 'SH' : 'CA',
          state: 'done',
        },
        ...(!limit
          ? [{id: 'c', name: 'Jordan', initials: 'JO', state: 'done' as const}]
          : []),
        ...(many
          ? [
              {id: 'd', name: 'Morgan', initials: 'ML', state: 'done' as const},
              {id: 'e', name: 'Sam', initials: 'SK', state: 'done' as const},
            ]
          : []),
      ],
    },
    tapIn,
    context: {
      tapIn,
      progress: unknown
        ? {
            viewer: {
              ...progress,
              streak: {count: null, unit, availability: 'recalculating'},
            },
            group: progress,
          }
        : {
            viewer: progress,
            group: {
              ...progress,
              progress: {covered: 3, required: 8, outcome: 'open'},
              streak: {count: 2, unit, availability: 'ready'},
            },
          },
    },
    photoUri: mode.includes('photo')
      ? Image.resolveAssetSource(
          require('../../../assets/hoy/goal-completed.png'),
        ).uri
      : undefined,
  });
  useEffect(() => {
    if (!ready) {
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      captureTapInStoryImage(ref)
        .then(uri => {
          if (active) {
            setExportUri(uri);
          }
        })
        .catch(error => {
          if (active) {
            setExportUri(String(error));
          }
        });
    }, 800);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [ready, mode]);
  const scale = Math.min((width - 24) / 360, (height - 120) / 640, 1);
  return (
    <View style={styles.screen}>
      <View collapsable={false} ref={ref} style={styles.capture}>
        <TapInStoryTemplateCard
          story={story}
          templateId={templateId}
          onImageSettled={() => setReady(true)}
        />
      </View>
      <View style={{width: 360 * scale, height: 640 * scale}}>
        <View style={[styles.previewCard, {transform: [{scale}]}]}>
          <TapInStoryTemplateCard
            story={story}
            templateId={templateId}
            showTransparencyGrid={templateId === 'transparentOverlay'}
          />
        </View>
      </View>
      <Text style={styles.caption}>{mode} · Native 1080 × 1920 export</Text>
      <Text numberOfLines={2} style={styles.path}>
        {exportUri}
      </Text>
      <Pressable accessibilityLabel="Close story preview" onPress={onClose}>
        <Text style={styles.caption}>Close preview</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  previewCard: {width: 360, height: 640, transformOrigin: 'top left'},
  screen: {
    flex: 1,
    backgroundColor: '#242630',
    paddingTop: 45,
    alignItems: 'center',
  },
  capture: {position: 'absolute', left: -1200, width: 360, height: 640},
  caption: {color: '#FFFFFF', fontSize: 12, marginTop: 8},
  path: {color: '#BAC2D0', fontSize: 8, paddingHorizontal: 20, marginTop: 4},
});

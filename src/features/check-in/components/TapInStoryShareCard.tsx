import React from 'react';
import {Flame} from 'lucide-react-native';
import {Image, Platform, StyleSheet, View} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Svg, {Defs, Pattern, Rect} from 'react-native-svg';

import {getCircleCategoryVisual} from '../../../design/components/CircleCategoryIcon';
import {BrandMark} from '../../../design/components/BrandMark';
import {HoystText} from '../../../design/components/HoystText';
import {radius} from '../../../design/tokens/radius';
import type {
  TapInStoryShareData,
  TapInStoryTemplateId,
} from '../services/tap-in-story-share';

type TapInStoryTemplateCardProps = {
  onPhotoSettled?: () => void;
  onImageSettled?: (uri: string) => void;
  showTransparencyGrid?: boolean;
  story: TapInStoryShareData;
  templateId: TapInStoryTemplateId;
};

type TapInStoryShareCardProps = {
  onPhotoSettled?: () => void;
  onImageSettled?: (uri: string) => void;
  story: TapInStoryShareData;
};

export const tapInStoryShareCardSize = {
  height: 640,
  width: 360,
} as const;

// Both preview and export use fixed typography within the 1080 x 1920 image.
function StoryText(props: React.ComponentProps<typeof HoystText>) {
  return <HoystText {...props} allowFontScaling={false} />;
}

function TransparencyGrid() {
  const patternId = `hoystStoryGrid${React.useId().replace(
    /[^a-zA-Z0-9]/g,
    '',
  )}`;

  return (
    <Svg
      height="100%"
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      width="100%">
      <Defs>
        <Pattern
          height="18"
          id={patternId}
          patternUnits="userSpaceOnUse"
          width="18">
          <Rect fill="#171821" height="18" width="18" x="0" y="0" />
          <Rect fill="#22232D" height="9" width="9" x="0" y="0" />
          <Rect fill="#22232D" height="9" width="9" x="9" y="9" />
        </Pattern>
      </Defs>
      <Rect fill={`url(#${patternId})`} height="100%" width="100%" />
    </Svg>
  );
}

function MemberCluster({
  members,
  memberCount,
  onImageSettled,
}: {
  members: TapInStoryShareData['members'];
  memberCount: number;
  onImageSettled?: (uri: string) => void;
}) {
  const remaining = Math.max(0, memberCount - members.length);

  return (
    <View style={styles.memberCluster} testID="tap-in-story-member-cluster">
      <View style={styles.memberAvatars}>
        {members.map((member, index) => {
          const source =
            member.avatarImage ??
            (member.avatarUrl ? {uri: member.avatarUrl} : undefined);

          return (
            <View
              key={member.id}
              style={[
                styles.memberAvatar,
                index > 0 ? styles.memberAvatarOverlap : undefined,
              ]}>
              {source ? (
                <Image
                  source={source}
                  style={styles.memberAvatarImage}
                  onLoadEnd={() =>
                    member.avatarUrl && onImageSettled?.(member.avatarUrl)
                  }
                />
              ) : (
                <StoryText style={styles.memberInitials}>
                  {member.initials}
                </StoryText>
              )}
            </View>
          );
        })}
        {remaining > 0 ? (
          <View style={styles.memberRemainder}>
            <StoryText style={styles.memberRemainderText}>
              +{remaining}
            </StoryText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function StoryDivider({transparent}: {transparent: boolean}) {
  return (
    <View
      testID="tap-in-story-divider"
      style={[
        styles.statDivider,
        transparent ? styles.transparentDivider : styles.neutralDivider,
      ]}
    />
  );
}

function balancedStoryTitle(title: string) {
  if (title.length > 40 || title.split(/\s+/).length < 4) {
    return title;
  }
  const midpoint = title.length / 2;
  const breaks = [...title.matchAll(/\s+/g)].map(match => match.index!);
  const split = breaks.reduce((closest, index) =>
    Math.abs(index - midpoint) < Math.abs(closest - midpoint) ? index : closest,
  );
  return `${title.slice(0, split)}\n${title.slice(split).trimStart()}`;
}

function StoryContent({
  story,
  transparent = false,
  onImageSettled,
}: {
  story: TapInStoryShareData;
  transparent?: boolean;
  onImageSettled?: (uri: string) => void;
}) {
  const textColor = transparent ? '#FFFFFF' : '#070B1A';
  const streak = story.personalProgress.streakLabel;
  return (
    <View
      style={[
        styles.storyContent,
        transparent ? styles.transparentContent : undefined,
      ]}>
      <View style={styles.contentGroup} testID="tap-in-story-content-group">
        <View style={styles.headerRow} testID="tap-in-story-header-row">
          <StoryText
            style={[styles.header, {color: textColor}]}
            testID="tap-in-story-header">
            {story.headerLabel.replace('my ', 'my\n')}
          </StoryText>
          {story.circleMode !== 'personal' && story.memberCount > 0 ? (
            <MemberCluster
              members={story.members}
              memberCount={story.memberCount}
              onImageSettled={onImageSettled}
            />
          ) : null}
        </View>
        <StoryText
          numberOfLines={3}
          style={[styles.circleTitle, {color: textColor}]}
          testID="tap-in-story-title">
          {balancedStoryTitle(story.circleTitle)}
        </StoryText>
        <View style={styles.statsRow} testID="tap-in-story-result-row">
          {story.result.quantityLabel ? (
            <>
              <StoryText
                numberOfLines={2}
                style={[styles.statText, styles.quantity, {color: textColor}]}
                testID="tap-in-story-quantity">
                {story.result.quantityLabel}
              </StoryText>
              <StoryDivider transparent={transparent} />
            </>
          ) : null}
          <StoryText
            style={[styles.statText, {color: textColor}]}
            testID="tap-in-story-status">
            {story.result.statusLabel}
          </StoryText>
          {streak ? (
            <>
              <StoryDivider transparent={transparent} />
              <View style={styles.streakRow} testID="tap-in-story-streak">
                <Flame
                  accessible={false}
                  color="#FF8A00"
                  fill="#FFB638"
                  size={15}
                  strokeWidth={1.8}
                />
                <StoryText style={[styles.statText, {color: textColor}]}>
                  {streak}
                </StoryText>
              </View>
            </>
          ) : null}
        </View>
        <BrandMark
          isDark={transparent}
          kind="logo"
          style={styles.wordmark}
          testID="tap-in-story-wordmark"
        />
      </View>
    </View>
  );
}

function TapInMomentStory({
  onPhotoSettled,
  onImageSettled,
  story,
}: Pick<
  TapInStoryTemplateCardProps,
  'onPhotoSettled' | 'onImageSettled' | 'story'
>) {
  const hasPhoto = Boolean(story.photoUri);
  const category = getCircleCategoryVisual(story.category, story.appearance);

  return (
    <View
      style={[styles.card, hasPhoto ? styles.photoCard : styles.neutralCard]}>
      {hasPhoto ? (
        <>
          <Image
            onLoadEnd={() => {
              onPhotoSettled?.();
              if (story.photoUri) {
                onImageSettled?.(story.photoUri);
              }
            }}
            resizeMode="cover"
            source={{uri: story.photoUri}}
            style={styles.backgroundPhoto}
          />
          <LinearGradient
            colors={['rgba(8,12,17,0.22)', 'rgba(8,12,17,0.82)']}
            locations={[0.08, 0.88]}
            style={StyleSheet.absoluteFill}
          />
          <StoryContent
            story={story}
            transparent
            onImageSettled={onImageSettled}
          />
        </>
      ) : (
        <>
          <LinearGradient
            colors={[category.backplateColor, '#FAFAF7']}
            locations={[0, 0.66]}
            style={StyleSheet.absoluteFill}
          />
          <StoryContent story={story} onImageSettled={onImageSettled} />
        </>
      )}
    </View>
  );
}

function TransparentOverlayStory({
  showTransparencyGrid = false,
  onImageSettled,
  story,
}: Pick<
  TapInStoryTemplateCardProps,
  'showTransparencyGrid' | 'onImageSettled' | 'story'
>) {
  return (
    <View style={[styles.card, styles.transparentCard]}>
      {showTransparencyGrid ? <TransparencyGrid /> : null}
      <StoryContent story={story} transparent onImageSettled={onImageSettled} />
    </View>
  );
}

export function TapInStoryTemplateCard({
  onPhotoSettled,
  onImageSettled,
  showTransparencyGrid,
  story,
  templateId,
}: TapInStoryTemplateCardProps): React.JSX.Element {
  if (templateId === 'transparentOverlay') {
    return (
      <TransparentOverlayStory
        onImageSettled={onImageSettled}
        showTransparencyGrid={showTransparencyGrid}
        story={story}
      />
    );
  }

  return (
    <TapInMomentStory
      onPhotoSettled={onPhotoSettled}
      onImageSettled={onImageSettled}
      story={story}
    />
  );
}

export function TapInStoryShareCard({
  onPhotoSettled,
  onImageSettled,
  story,
}: TapInStoryShareCardProps): React.JSX.Element {
  return (
    <TapInStoryTemplateCard
      onImageSettled={onImageSettled}
      onPhotoSettled={onPhotoSettled}
      story={story}
      templateId="tapInMoment"
    />
  );
}

const styles = StyleSheet.create({
  backgroundPhoto: {height: '100%', position: 'absolute', width: '100%'},
  card: {
    height: tapInStoryShareCardSize.height,
    width: tapInStoryShareCardSize.width,
    overflow: 'hidden',
  },
  headerRow: {flexDirection: 'row', alignItems: 'center', gap: 8},
  header: {fontSize: 10.5, fontWeight: '400', lineHeight: 14},
  circleTitle: {
    fontFamily: Platform.OS === 'ios' ? 'HelveticaNeue-BoldItalic' : 'System',
    fontSize: 21,
    fontWeight: '700',
    fontStyle: 'italic',
    lineHeight: 24,
    textAlign: 'left',
  },
  contentGroup: {gap: 23},
  memberAvatar: {
    alignItems: 'center',
    backgroundColor: '#F1F1EE',
    borderColor: '#FFFFFF',
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 24,
  },
  memberAvatarImage: {height: '100%', resizeMode: 'cover', width: '100%'},
  memberAvatarOverlap: {marginLeft: -6},
  memberAvatars: {alignItems: 'center', flexDirection: 'row'},
  memberCluster: {alignItems: 'center', flexDirection: 'row'},
  memberInitials: {
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 12,
    color: '#26324B',
  },
  memberRemainder: {
    alignItems: 'center',
    backgroundColor: '#F1F1EE',
    borderColor: '#FFFFFF',
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    marginLeft: -6,
    width: 24,
  },
  memberRemainderText: {
    fontSize: 8,
    fontWeight: '700',
    lineHeight: 12,
    color: '#26324B',
  },
  neutralCard: {backgroundColor: '#FAFAF7'},
  photoCard: {backgroundColor: '#101218'},
  statText: {fontSize: 11, fontWeight: '400', lineHeight: 16},
  quantity: {flexShrink: 1},
  streakRow: {flexDirection: 'row', alignItems: 'center', gap: 3},
  statsRow: {flexDirection: 'row', gap: 7, alignItems: 'center'},
  statDivider: {width: StyleSheet.hairlineWidth, height: 10},
  transparentDivider: {backgroundColor: 'rgba(255,255,255,0.16)'},
  neutralDivider: {backgroundColor: 'rgba(7,11,26,0.12)'},
  storyContent: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: 36,
    paddingTop: 36,
    paddingBottom: 36,
  },
  wordmark: {width: 64, height: 27, marginLeft: -2},
  transparentCard: {backgroundColor: 'transparent'},
  transparentContent: {
    shadowColor: '#000000',
    shadowOffset: {height: 1, width: 0},
    shadowOpacity: 0.54,
    shadowRadius: 3,
  },
});

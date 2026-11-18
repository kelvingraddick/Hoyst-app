import React, {useRef, useState} from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {Check, MoreHorizontal} from 'lucide-react-native';
import {
  DSButton,
  DSListRow,
  DSSurface,
  DSText,
  useSystemTheme,
} from '../../design/system';
import {useSafety} from './SafetyContext';
import {
  newReportId,
  reportReasons,
  setUserBlocked,
  submitSafetyReport,
  type ReportReason,
  type ReportTarget,
} from './safety-service';

export function SafetyActions({
  target,
  targetUid,
  viewerUid,
  name = 'this person',
  label,
  onSignIn,
}: {
  target: ReportTarget;
  targetUid?: string;
  viewerUid?: string;
  name?: string;
  label?: string;
  onSignIn?: () => void;
}) {
  const theme = useSystemTheme();
  const safety = useSafety();
  const [visible, setVisible] = useState(false);
  const [reason, setReason] = useState<ReportReason>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const requestId = useRef<string | undefined>(undefined);
  if ((!viewerUid && !onSignIn) || (viewerUid && viewerUid === targetUid))
    {return null;}
  const blocked = targetUid ? safety.blockedIds.has(targetUid) : false;
  const reportLabel =
    target.type === 'user'
      ? 'Report user'
      : target.type === 'circle'
      ? 'Report Circle'
      : 'Report content';
  const openReport = () => {
    requestId.current = newReportId();
    setReason(undefined);
    setError(undefined);
    setVisible(true);
  };
  const toggleBlock = () => {
    if (!targetUid) {return;}
    Alert.alert(
      blocked ? `Unblock ${name}?` : `Block ${name}?`,
      blocked
        ? 'Their posts and nudges can appear again.'
        : 'Their Circle feed posts will be hidden. Nudges and reactions between you will be stopped. Shared Circle memberships and progress stay the same. They will not be notified.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: blocked ? 'Unblock' : 'Block',
          style: 'destructive',
          onPress: () => {
            setBusy(true);
            void setUserBlocked(targetUid, !blocked)
              .catch(() =>
                Alert.alert('Could not update block', 'Please try again.'),
              )
              .finally(() => setBusy(false));
          },
        },
      ],
    );
  };
  const sendReport = async () => {
    if (!reason || !requestId.current || busy) {return;}
    setBusy(true);
    setError(undefined);
    try {
      await submitSafetyReport(target, reason, requestId.current);
      setVisible(false);
      Alert.alert(
        'Report received',
        'Thank you. Hoyst will review this privately.',
      );
    } catch (e) {
      const code = String((e as {code?: string}).code || '');
      setError(
        code.includes('resource-exhausted')
          ? 'You have sent several reports. Try again later or contact support.'
          : 'Could not send your report. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          target.type === 'circle'
            ? 'Circle safety options'
            : `Safety options for ${name}`
        }
        disabled={busy}
        onPress={() =>
          !viewerUid
            ? Alert.alert(
                'Sign in to continue',
                'Sign in to report content or block a user.',
                [
                  {text: 'Cancel', style: 'cancel'},
                  {text: 'Sign in', onPress: onSignIn},
                ],
              )
            : target.type === 'circle'
            ? openReport()
            : Alert.alert('Safety options', undefined, [
                {text: reportLabel, onPress: openReport},
                ...(targetUid
                  ? [
                      {
                        text: blocked ? 'Unblock user' : 'Block user',
                        onPress: toggleBlock,
                      },
                    ]
                  : []),
                {text: 'Cancel', style: 'cancel'},
              ])
        }
        style={styles.options}>
        <MoreHorizontal size={22} color={theme.muted} />
        {label ? (
          <DSText variant="secondary" tone="muted">
            {label}
          </DSText>
        ) : null}
      </Pressable>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!busy) {setVisible(false);}
        }}>
        <View style={styles.backdrop}>
          <View
            accessibilityViewIsModal
            style={[styles.sheet, {backgroundColor: theme.canvas}]}>
            <ScrollView contentContainerStyle={styles.content}>
              <DSText variant="heading" accessibilityRole="header">
                {reportLabel}
              </DSText>
              <DSText tone="muted">
                Choose the reason that best fits. Your report and the relevant
                content will be sent privately to Hoyst for review. The person
                will not see who reported them.
              </DSText>
              <DSSurface>
                {reportReasons.map(([value, label]) => (
                  <DSListRow
                    key={value}
                    title={label}
                    accessibilityLabel={`${label}${
                      reason === value ? ', selected' : ''
                    }`}
                    onPress={busy ? undefined : () => setReason(value)}
                    action={
                      reason === value ? (
                        <Check size={20} color={theme.action} />
                      ) : undefined
                    }
                  />
                ))}
              </DSSurface>
              {error ? (
                <DSText tone="danger" accessibilityRole="alert">
                  {error}
                </DSText>
              ) : null}
              <DSButton
                label="Send report"
                busy={busy}
                disabled={!reason}
                onPress={() => void sendReport()}
              />
              <DSButton
                label="Cancel"
                variant="quiet"
                disabled={busy}
                onPress={() => setVisible(false)}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}
const styles = StyleSheet.create({
  options: {
    minWidth: 44,
    minHeight: 44,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  sheet: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '85%',
    borderRadius: 24,
    overflow: 'hidden',
  },
  content: {padding: 20, gap: 16},
});

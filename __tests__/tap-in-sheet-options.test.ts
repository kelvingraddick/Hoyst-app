import {Platform} from 'react-native';
import {
  getTapInComposerScreenOptions,
  getTapInPickerScreenOptions,
  getTapInSheetDetents,
} from '../src/navigation/tap-in-sheet-options';

describe('Tap In composer sheet options', () => {
  it('opens as a compact, expandable native form sheet', () => {
    expect(getTapInComposerScreenOptions('#F4F3FB')).toMatchObject({
      contentStyle: {backgroundColor: '#F4F3FB'},
      gestureEnabled: true,
      headerShown: false,
      presentation: 'formSheet',
      sheetAllowedDetents: [0.3, 0.92],
      sheetCornerRadius: 32,
      sheetExpandsWhenScrolledToEdge: true,
      sheetGrabberVisible: true,
      sheetInitialDetentIndex: 0,
      sheetLargestUndimmedDetentIndex: 'none',
    });
  });
});

it('keeps Android controls visible without waiting for a measured detent update', () => {
  const platform = jest.replaceProperty(Platform, 'OS', 'android');
  try {
    for (const measuredDetents of [[0.3, 0.92], [0.65, 0.92], [0.92]]) {
      expect(
        getTapInComposerScreenOptions('#F4F3FB', measuredDetents)
          .sheetAllowedDetents,
      ).toEqual([0.92]);
    }
  } finally {
    platform.restore();
  }
});

it('opens the selector as the same native form sheet at a list-friendly stop', () => {
  expect(getTapInPickerScreenOptions('#F4F3FB')).toMatchObject({
    contentStyle: {backgroundColor: '#F4F3FB'},
    gestureEnabled: true,
    presentation: 'formSheet',
    sheetAllowedDetents: [0.92],
    sheetInitialDetentIndex: 0,
    sheetExpandsWhenScrolledToEdge: false,
  });
});

it('fits short content while retaining an expanded stop and caps large content', () => {
  expect(getTapInSheetDetents(400, 800)).toEqual([0.5, 0.92]);
  expect(getTapInSheetDetents(480, 800)).toEqual([0.6, 0.92]);
  expect(getTapInSheetDetents(1200, 800)).toEqual([0.92]);
  expect(getTapInSheetDetents(0, 0)).toEqual([0.3, 0.92]);
});

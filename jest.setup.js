/* eslint-env jest */
require('react-native-gesture-handler/jestSetup');

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock NetInfo
jest.mock('@react-native-community/netinfo', () => ({
  addEventListener: jest.fn(() => jest.fn()),
  fetch: jest.fn().mockResolvedValue({
    isConnected: true,
    isInternetReachable: true,
    type: 'wifi',
  }),
}));

// Mock expo-crypto
jest.mock('expo-crypto', () => ({
  randomUUID: jest.fn(() => 'test-session-uuid-1234'),
}));

// Mock expo-sqlite
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn().mockResolvedValue({
    execAsync: jest.fn().mockResolvedValue(undefined),
    runAsync: jest.fn().mockResolvedValue({ lastInsertRowId: 1, changes: 1 }),
    getFirstAsync: jest.fn().mockResolvedValue({ user_version: 1 }),
    getAllAsync: jest.fn().mockResolvedValue([]),
    withTransactionAsync: jest.fn(async (cb) => cb()),
  }),
}));

// Mock react-native-reanimated
try {
  const reanimated = require('react-native-reanimated');
  if (reanimated.setUpTests) {
    reanimated.setUpTests();
  }
} catch {
  // Reanimated might already be mocked by jest-expo
}

// Mock react-native-reanimated-carousel for unit tests
jest.mock('react-native-reanimated-carousel', () => {
  const React = require('react');
  const { View } = require('react-native');
  const MockCarousel = ({ data, renderItem }) =>
    React.createElement(
      View,
      { testID: 'reanimated-carousel' },
      (data || []).map((item, index) =>
        React.createElement(View, { key: index }, renderItem({ item, index }))
      )
    );
  return {
    __esModule: true,
    default: MockCarousel,
    Carousel: MockCarousel,
  };
});

// React Native SVG mock for native node / test-renderer environment
jest.mock('react-native-svg', () => {
  const React = require('react');
  const { View, Text } = require('react-native');

  const createMock = (name) => {
    const Component = (props) => React.createElement(View, { testID: name, ...props }, props.children);
    Component.displayName = name;
    return Component;
  };

  const MockText = ({ children, ...props }) =>
    React.createElement(Text, { testID: 'SvgText', ...props }, children);
  MockText.displayName = 'Text';

  const MockTSpan = ({ children, ...props }) =>
    React.createElement(Text, { testID: 'SvgTSpan', ...props }, children);
  MockTSpan.displayName = 'Text';

  return {
    __esModule: true,
    default: createMock('Svg'),
    Svg: createMock('Svg'),
    Circle: createMock('Circle'),
    Ellipse: createMock('Ellipse'),
    G: createMock('G'),
    Text: MockText,
    TSpan: MockTSpan,
    Path: createMock('Path'),
    Polygon: createMock('Polygon'),
    Polyline: createMock('Polyline'),
    Line: createMock('Line'),
    Rect: createMock('Rect'),
    Use: createMock('Use'),
    Image: createMock('Image'),
    Symbol: createMock('Symbol'),
    Defs: createMock('Defs'),
    LinearGradient: createMock('LinearGradient'),
    RadialGradient: createMock('RadialGradient'),
    Stop: createMock('Stop'),
    ClipPath: createMock('ClipPath'),
    Pattern: createMock('Pattern'),
    Mask: createMock('Mask'),
  };
});

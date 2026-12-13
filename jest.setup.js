// Metro/Expo cung cấp `__DEV__`; Jest không có nên gán mặc định.
globalThis.__DEV__ = true;

// AsyncStorage là native module: dùng mock chính thức của thư viện trong môi trường node.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['<rootDir>/test/**/*.test.ts', '<rootDir>/test/**/*.test.tsx'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  collectCoverageFrom: [
    'src/lib/**/*.ts',
    'src/data/**/*.ts',
    'src/services/**/*.ts',
    'src/app/api/**/*.ts',
  ],
  transform: {
    '^.+\\.tsx?$': [
      'ts-jest',
      {
        // Kiểu được kiểm tra bằng `bun run typecheck`; Jest chỉ cần biên dịch.
        diagnostics: false,
        tsconfig: {
          jsx: 'react-jsx',
          moduleResolution: 'node',
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          types: ['jest', 'node'],
        },
      },
    ],
  },
};

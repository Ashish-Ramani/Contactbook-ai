module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  moduleNameMapper: {
    '@contactsbook/shared': '<rootDir>/../../packages/shared/src/index.ts',
  },
};

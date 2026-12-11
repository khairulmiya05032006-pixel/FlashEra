module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
  forceExit: true,
  setupFilesAfterEnv: ['./tests/setup.js'],
  moduleNameMapper: {
    '^sanitize-html$': '<rootDir>/tests/__mocks__/sanitize-html.js'
  }
};

module.exports = {
  testEnvironment: 'node',
  // The first run downloads a MongoDB binary for mongodb-memory-server, which can
  // take several minutes on a cold cache. Later runs connect in a few seconds.
  testTimeout: 180000,
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: [
    'controllers/**/*.js',
    'middleware/**/*.js',
    'models/**/*.js',
    'routes/**/*.js',
    'utils/**/*.js',
    '!utils/seedDemoData.js',
  ],
};

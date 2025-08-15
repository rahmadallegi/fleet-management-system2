import type { Config } from '@jest/types';

const config: Config.InitialOptions = {
  transform: {
    '^.+\\.js$': ['babel-jest', { configFile: './babel.config.js' }],
  },
  testEnvironment: 'node',
  verbose: true,
  extensionsToTreatAsEsm: ['.js'],
  globals: {
    'babel-jest': {
      useESM: true,
    },
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(supertest)/)',
  ],
};

export default config;

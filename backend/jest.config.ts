import type { Config } from '@jest/types';

const jestConfig: Config.InitialOptions = {
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  testEnvironment: 'node',
  verbose: true,
};

export default jestConfig;

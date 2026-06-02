import {ReactNativeKeplerUdp} from '../src';

jest.mock('../src/turbo-modules/ReactNativeKeplerUdp');

describe('Template Turbomodule library tests', () => {
  it('Sample Test Case', () => {
    expect(ReactNativeKeplerUdp.getMajorVersion()).toBe(1);
  });
});

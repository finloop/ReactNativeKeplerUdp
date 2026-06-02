import 'react-native';
import * as React from 'react';
import {render} from '@testing-library/react-native';

jest.mock('@amazon-devices/react-navigation__native', () => ({
  NavigationContainer: ({children}: {children: React.ReactNode}) => children,
}));

jest.mock('@amazon-devices/react-navigation__stack', () => {
  const React = require('react');
  const {View} = require('react-native');
  return {
    createStackNavigator: () => ({
      Navigator: ({children}: {children: React.ReactNode}) => (
        <View>{children}</View>
      ),
      Screen: ({component: Component}: {component: React.ComponentType}) => (
        <Component />
      ),
    }),
  };
});

jest.mock('@amazon-devices/react-navigation__core', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
    goBack: jest.fn(),
  }),
}));

import {App} from '../src/App';

describe('App tests', () => {
  it('renders the navigation structure', () => {
    const screen = render(<App />);
    expect(screen).toMatchSnapshot();
  });
});
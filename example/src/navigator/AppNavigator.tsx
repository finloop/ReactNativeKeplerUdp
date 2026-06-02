import React from 'react';
import {NavigationContainer} from '@amazon-devices/react-navigation__native';
import {createStackNavigator} from '@amazon-devices/react-navigation__stack';
import {HomeScreen} from '../screens/HomeScreen';
import {PingPongScreen} from '../screens/PingPongScreen';
import {JellyfinDiscoveryScreen} from '../screens/JellyfinDiscoveryScreen';
import type {AppNavigatorParamList} from './types';

const Stack = createStackNavigator<AppNavigatorParamList>();

export const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="PingPong" component={PingPongScreen} />
        <Stack.Screen name="JellyfinDiscovery" component={JellyfinDiscoveryScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
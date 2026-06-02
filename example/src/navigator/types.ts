export type AppNavigatorParamList = {
  Home: undefined;
  PingPong: undefined;
  JellyfinDiscovery: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends AppNavigatorParamList {}
  }
}
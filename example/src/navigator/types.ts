export type AppNavigatorParamList = {
  Home: undefined;
  PingPong: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends AppNavigatorParamList {}
  }
}
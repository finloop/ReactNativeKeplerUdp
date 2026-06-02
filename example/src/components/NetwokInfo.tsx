import * as Network from '@amazon-devices/expo-network';
import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View} from 'react-native';

export const NetworkInfo = () => {
  const [networkState, setNetworkState] = useState<Network.NetworkState>();
  const [ipAddress, setIpAddress] = useState<string>();
  const [airplaneModeEnabled, setAirplaneModeEnabled] = useState<boolean>();

  useEffect(() => {
    (async () => {
      setNetworkState(await Network.getNetworkStateAsync());
      setIpAddress(await Network.getIpAddressAsync());
      setAirplaneModeEnabled(await Network.isAirplaneModeEnabledAsync());
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Network Status</Text>
      <Text style={styles.text}>
        Type: {networkState?.type ?? '—'}  ·  Connected:{' '}
        {String(networkState?.isConnected ?? false)}  ·  Internet:{' '}
        {String(networkState?.isInternetReachable ?? false)}
      </Text>
      <Text style={styles.text}>IP: {ipAddress ?? '—'}</Text>
      <Text style={styles.text}>
        Airplane mode: {String(airplaneModeEnabled ?? false)}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#16213e',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2a2a4e',
    padding: 12,
    marginBottom: 16,
  },
  text: {
    color: '#8a8a9a',
    fontSize: 14,
  },
  label: {
    color: '#e0e0e0',
    fontSize: 14,
    fontWeight: '600',
  },
});
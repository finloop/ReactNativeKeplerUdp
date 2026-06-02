import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, ScrollView} from 'react-native';
import {ReactNativeKeplerUdp} from '@amazon-devices/reactnativekeplerudp';

export const App = () => {
  const [log, setLog] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLog(prev => [...prev.slice(-50), msg]);
  };

  useEffect(() => {
    addLog('Creating UDP socket (udp4)...');

    const socketId = ReactNativeKeplerUdp.createSocket({
      type: 'udp4',
      reuseAddr: true,
      reusePort: true,
      ipv6Only: false,
      recvBufferSize: 4096,
      sendBufferSize: 4096,
    });

    addLog(`Socket created with ID: ${socketId}`);

    ReactNativeKeplerUdp.setBroadcast(socketId, true);
    addLog('Broadcast enabled');

    ReactNativeKeplerUdp.bind(socketId, 0, '0.0.0.0', () => {
      addLog('Socket bound to port 0 (ephemeral)');
    });

    ReactNativeKeplerUdp.addListener('message');
    addLog('Listening for messages...');

    const testMsg = 'Hello UDP!';
    ReactNativeKeplerUdp.send(
      socketId,
      btoa(testMsg),
      8888,
      '127.0.0.1',
      () => {
        addLog(`Sent: "${testMsg}" to 127.0.0.1:8888`);
      },
    );

    return () => {
      ReactNativeKeplerUdp.removeListeners(1);
      ReactNativeKeplerUdp.close(socketId, () => {
        addLog('Socket closed');
      });
    };
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.log}>
        {log.map((entry, i) => (
          <Text key={i} style={styles.logEntry}>
            {entry}
          </Text>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    padding: 20,
  },
  log: {
    flex: 1,
    marginTop: 40,
  },
  logEntry: {
    color: '#e0e0e0',
    fontFamily: 'monospace',
    fontSize: 14,
    marginBottom: 4,
  },
});
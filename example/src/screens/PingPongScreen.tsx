import React, {useEffect, useRef, useState} from 'react';
import {
  NativeEventEmitter,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
} from 'react-native';
import {useNavigation} from '@amazon-devices/react-navigation__core';
import {ReactNativeKeplerUdp} from '@amazon-devices/reactnativekeplerudp';
import {Buffer} from 'buffer';

const PING_PORT = 8888;
const PONG_PORT = 8889;

const emitter = new NativeEventEmitter();

export const PingPongScreen = () => {
  const navigation = useNavigation();
  const [log, setLog] = useState<string[]>([]);
  const pingSocketIdRef = useRef(-1);
  const pongSocketIdRef = useRef(-1);

  const addLog = (msg: string) => {
    setLog(prev => [...prev.slice(-50), msg]);
  };

  const sendPing = () => {
    const pingId = pingSocketIdRef.current;
    if (pingId === -1) {
      return;
    }
    ReactNativeKeplerUdp.send(
      pingId,
      Buffer.from('PING').toString('base64'),
      PONG_PORT,
      '127.0.0.1',
      () => {
        addLog('[PING] manual PING -> :8889');
      },
    );
  };

  useEffect(() => {
    ReactNativeKeplerUdp.addListener('message');

    const pingSocketId = ReactNativeKeplerUdp.createSocket({
      type: 'udp4',
      reuseAddr: true,
      reusePort: true,
      ipv6Only: false,
      recvBufferSize: 4096,
      sendBufferSize: 4096,
    });
    pingSocketIdRef.current = pingSocketId;
    addLog(`[PING] Socket created (id=${pingSocketId})`);

    const pongSocketId = ReactNativeKeplerUdp.createSocket({
      type: 'udp4',
      reuseAddr: true,
      reusePort: true,
      ipv6Only: false,
      recvBufferSize: 4096,
      sendBufferSize: 4096,
    });
    pongSocketIdRef.current = pongSocketId;
    addLog(`[PONG] Socket created (id=${pongSocketId})`);

    ReactNativeKeplerUdp.bind(pingSocketId, PING_PORT, '0.0.0.0', () => {
      addLog(`[PING] Bound to 0.0.0.0:${PING_PORT}`);
    });

    ReactNativeKeplerUdp.bind(pongSocketId, PONG_PORT, '0.0.0.0', () => {
      addLog(`[PONG] Bound to 0.0.0.0:${PONG_PORT}`);

      addLog('=== Starting ping-pong ===');
      ReactNativeKeplerUdp.send(
        pingSocketId,
        Buffer.from('PING').toString('base64'),
        PONG_PORT,
        '127.0.0.1',
        () => {
          addLog('[PING] sent PING -> :8889');
        },
      );
    });

    const subscription = emitter.addListener(
      'UdpSocketMessage',
      (payload: {id: number; data: string; address: string; port: number}) => {
        const {id, data} = payload;
        const msg = Buffer.from(data, 'base64').toString();
        const label = id === pingSocketId ? 'PING' : 'PONG';

        if (msg === 'PING') {
          addLog(`[${label}] received PING`);
          ReactNativeKeplerUdp.send(
            id,
            Buffer.from('PONG').toString('base64'),
            PING_PORT,
            '127.0.0.1',
            () => {
              addLog(`[${label}] sent PONG back -> :${PING_PORT}`);
            },
          );
        } else if (msg === 'PONG') {
          addLog(`[${label}] received PONG`);
          setTimeout(() => {
            const selfId = id === pingSocketId ? pingSocketId : pongSocketId;
            const targetPort = id === pingSocketId ? PONG_PORT : PING_PORT;
            ReactNativeKeplerUdp.send(
              selfId,
              Buffer.from('PING').toString('base64'),
              targetPort,
              '127.0.0.1',
              () => {
                addLog(`[${label}] sent PING -> :${targetPort}`);
              },
            );
          }, 1000);
        }
      },
    );

    return () => {
      subscription.remove();
      ReactNativeKeplerUdp.removeListeners(1);
      ReactNativeKeplerUdp.close(pingSocketId, () => {
        addLog('[PING] Socket closed');
      });
      ReactNativeKeplerUdp.close(pongSocketId, () => {
        addLog('[PONG] Socket closed');
      });
    };
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>UDP Ping-Pong</Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={sendPing}>
        <Text style={styles.buttonText}>Send PING</Text>
      </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backButton: {
    backgroundColor: '#16213e',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginRight: 16,
  },
  backButtonText: {
    color: '#e94560',
    fontSize: 16,
    fontWeight: '600',
  },
  title: {
    color: '#e0e0e0',
    fontSize: 20,
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#e94560',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignSelf: 'center',
    marginBottom: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  log: {
    flex: 1,
  },
  logEntry: {
    color: '#e0e0e0',
    fontFamily: 'monospace',
    fontSize: 14,
    marginBottom: 4,
  },
});
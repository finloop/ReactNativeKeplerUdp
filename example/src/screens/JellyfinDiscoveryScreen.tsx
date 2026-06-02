import React, {useCallback, useState} from 'react';
import {
  FlatList,
  NativeEventEmitter,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@amazon-devices/react-navigation__core';
import {ReactNativeKeplerUdp} from '@amazon-devices/reactnativekeplerudp';
import {Buffer} from 'buffer';
import { NetworkInfo } from '../components/NetwokInfo';

const DISCOVERY_MESSAGE = 'Who is JellyfinServer?';
const DISCOVERY_TIMEOUT_MS = 5000;

const emitter = new NativeEventEmitter();

interface ServerInfo {
  address: string;
  port: number;
  serverId?: string;
  serverName?: string;
}

export const JellyfinDiscoveryScreen = () => {
  const navigation = useNavigation();
  const [servers, setServers] = useState<ServerInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startDiscovery = useCallback(() => {
    setIsSearching(true);
    setServers([]);
    setError(null);

    ReactNativeKeplerUdp.addListener('message');

    const discovered = new Set<string>();

    const subscription = emitter.addListener(
      'UdpSocketMessage',
      (payload: {id: number; data: string; address: string; port: number}) => {
        if (discovered.has(payload.address)) {
          return;
        }
        try {
          const response = Buffer.from(payload.data, 'base64').toString();
          const serverData = JSON.parse(response);
          discovered.add(payload.address);
          setServers(prev => [
            ...prev,
            {
              address: `http://${payload.address}:${serverData.Port || 8096}`,
              port: serverData.Port || 8096,
              serverId: serverData.Id,
              serverName: serverData.Name,
            },
          ]);
        } catch (_) {}
      },
    );

    const socketId = ReactNativeKeplerUdp.createSocket({
      type: 'udp4',
      reuseAddr: true,
      reusePort: true,
      ipv6Only: false,
      recvBufferSize: 65536,
      sendBufferSize: 65536,
    });

    let timeout: ReturnType<typeof setTimeout>;

    const cleanup = () => {
      subscription.remove();
      ReactNativeKeplerUdp.removeListeners(1);
      ReactNativeKeplerUdp.close(socketId, () => {});
      setIsSearching(false);
    };

    ReactNativeKeplerUdp.bind(socketId, 0, '0.0.0.0', (bindResult?: {message?: string}) => {
      if (bindResult?.message) {
        setError(`Bind failed: ${bindResult.message}`);
        cleanup();
        return;
      }
      ReactNativeKeplerUdp.setBroadcast(socketId, true);
      ReactNativeKeplerUdp.send(
        socketId,
        Buffer.from(DISCOVERY_MESSAGE).toString('base64'),
        7358, // relay port; revert to JELLYFIN_DISCOVERY_PORT before shipping
        '10.0.2.2', // relay host; revert to '255.255.255.255' before shipping
        (sendErr?: {message: string}) => {
          if (sendErr) {
            setError(`Broadcast failed: ${sendErr.message}`);
            cleanup();
            return;
          }
          timeout = setTimeout(cleanup, DISCOVERY_TIMEOUT_MS);
        },
      );
    });
  }, []);

  return (
    <View style={styles.container}>
      <NetworkInfo />
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>{'< Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Jellyfin Discovery</Text>
      </View>

      <TouchableOpacity
        style={[styles.discoverButton, isSearching && styles.discoverButtonDisabled]}
        onPress={startDiscovery}
        disabled={isSearching}>
        <Text style={styles.discoverButtonText}>
          {isSearching ? 'Searching...' : 'Discover Servers'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.sectionTitle}>Discovered Servers</Text>

      {error != null ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : null}

      {servers.length === 0 ? (
        <Text style={styles.emptyText}>
          {isSearching
            ? 'Listening for Jellyfin servers...'
            : 'Press "Discover Servers" to scan the network'}
        </Text>
      ) : (
        <FlatList
          data={servers}
          keyExtractor={(item, index) => `${item.address}-${index}`}
          renderItem={({item}) => (
            <View style={styles.serverCard}>
              <Text style={styles.serverName}>
                {item.serverName || 'Unknown Server'}
              </Text>
              <Text style={styles.serverAddress}>{item.address}</Text>
              {item.serverId != null ? (
                <Text style={styles.serverId}>ID: {item.serverId}</Text>
              ) : null}
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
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
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#16213e',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginRight: 16,
  },
  backButtonText: {
    color: '#e94560',
    fontSize: 20,
    fontWeight: '600',
  },
  title: {
    color: '#e0e0e0',
    fontSize: 28,
    fontWeight: '700',
  },
  discoverButton: {
    backgroundColor: '#e94560',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 12,
    alignSelf: 'center',
    marginBottom: 32,
  },
  discoverButtonDisabled: {
    backgroundColor: '#5a2d3a',
  },
  discoverButtonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  sectionTitle: {
    color: '#e0e0e0',
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 16,
  },
  emptyText: {
    color: '#8a8a9a',
    fontSize: 20,
    textAlign: 'center',
    marginTop: 32,
  },
  errorText: {
    color: '#e94560',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 40,
  },
  serverCard: {
    backgroundColor: '#16213e',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#2a2a4e',
  },
  serverName: {
    color: '#e0e0e0',
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  serverAddress: {
    color: '#e94560',
    fontSize: 18,
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  serverId: {
    color: '#8a8a9a',
    fontSize: 16,
  },
});
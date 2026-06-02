import React, {useState} from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import {useNavigation} from '@amazon-devices/react-navigation__core';

interface ExampleItem {
  key: string;
  title: string;
  description: string;
  screen: keyof import('../navigator/types').AppNavigatorParamList;
}

const EXAMPLES: ExampleItem[] = [
  {
    key: 'pingpong',
    title: 'UDP Ping-Pong',
    description: 'Demonstrates UDP socket creation, binding, send/receive between two sockets.',
    screen: 'PingPong',
  },
  {
    key: 'jellyfin',
    title: 'Jellyfin Discovery',
    description: 'Scans the local network for Jellyfin media servers using UDP broadcast.',
    screen: 'JellyfinDiscovery',
  },
];

const NUM_COLUMNS = 4;
const CARD_GAP = 24;
const MAX_CARD_WIDTH = 320;
const CARD_HEIGHT = 280;

export const HomeScreen = () => {
  const navigation = useNavigation();
  const {width: screenWidth} = useWindowDimensions();
  const containerPadding = 40;
  const availableWidth = screenWidth - containerPadding * 2;
  const colGap = CARD_GAP * (NUM_COLUMNS - 1);
  const calculatedWidth = (availableWidth - colGap) / NUM_COLUMNS;
  const cardWidth = Math.min(calculatedWidth, MAX_CARD_WIDTH);

  const renderCard = ({item}: {item: ExampleItem}) => (
    <ExampleCard
      item={item}
      width={cardWidth}
      height={CARD_HEIGHT}
      onPress={() => navigation.navigate(item.screen)}
    />
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kepler UDP Examples</Text>
      <Text style={styles.subtitle}>
        Select an example to explore the ReactNativeKeplerUdp API
      </Text>
      <FlatList
        data={EXAMPLES}
        renderItem={renderCard}
        keyExtractor={item => item.key}
        numColumns={NUM_COLUMNS}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.gridRow}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const ExampleCard = ({
  item,
  width,
  height,
  onPress,
}: {
  item: ExampleItem;
  width: number;
  height: number;
  onPress: () => void;
}) => {
  const [focused, setFocused] = useState(false);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {width, height},
        focused && styles.cardFocused,
      ]}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      activeOpacity={0.8}>
      <View style={styles.cardIcon}>
        <Text style={styles.cardIconText}>{item.title.charAt(0)}</Text>
      </View>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <Text style={styles.cardDescription} numberOfLines={3}>
        {item.description}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 40,
    paddingTop: 60,
  },
  title: {
    color: '#e0e0e0',
    fontSize: 48,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    color: '#8a8a9a',
    fontSize: 26,
    textAlign: 'center',
    marginBottom: 48,
  },
  gridContent: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  gridRow: {
    gap: CARD_GAP,
    marginBottom: CARD_GAP,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#16213e',
    borderRadius: 16,
    padding: 24,
    margin: 10,
    justifyContent: 'space-between',
    borderWidth: 4,
    borderColor: 'transparent',
  },
  cardFocused: {
    borderColor: '#e94560',
    backgroundColor: '#1a2a4e',
    transform: [{scale: 1.05}],
  },
  cardIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#e94560',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  cardIconText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '700',
  },
  cardTitle: {
    color: '#e0e0e0',
    fontSize: 26,
    fontWeight: '600',
  },
  cardDescription: {
    color: '#8a8a9a',
    fontSize: 20,
    lineHeight: 28,
  },
});
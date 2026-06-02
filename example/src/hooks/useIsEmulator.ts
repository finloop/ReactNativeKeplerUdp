import {useState, useEffect} from 'react';
import * as Network from '@amazon-devices/expo-network';

export function useIsEmulator(): boolean | null {
  const [isEmulator, setIsEmulator] = useState<boolean | null>(null);

  useEffect(() => {
    Network.getIpAddressAsync().then(ip => {
      setIsEmulator(typeof ip === 'string' && ip.startsWith('10.0.2.'));
    });
  }, []);

  return isEmulator;
}
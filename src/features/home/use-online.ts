import * as Network from 'expo-network';
import { useEffect, useState } from 'react';

function connected(state: Network.NetworkState) {
  if (state.isConnected === false) return false;
  if (state.isInternetReachable === false) return false;
  return true;
}

export function useOnline() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    let active = true;
    Network.getNetworkStateAsync()
      .then((state) => {
        if (active) setOnline(connected(state));
      })
      .catch(() => undefined);
    const subscription = Network.addNetworkStateListener((state) => {
      setOnline(connected(state));
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return online;
}

import { Tabs } from 'expo-router';

import { FloatingTabBar } from '@/components/navigation/FloatingTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="visits" />
      <Tabs.Screen name="check" />
      <Tabs.Screen name="offers" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="ai" options={{ href: null }} />
    </Tabs>
  );
}

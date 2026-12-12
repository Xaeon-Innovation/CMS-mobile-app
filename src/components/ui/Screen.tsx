import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing } from '@/theme/tokens';

type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function Screen({ children, scroll = true, style, refreshing = false, onRefresh }: ScreenProps) {
  const insets = useSafeAreaInsets();

  if (!scroll) {
    return (
      <View
        className="flex-1 bg-cream"
        style={[
          {
            paddingTop: insets.top + spacing[3],
            paddingHorizontal: spacing.screen,
          },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  return (
    <View className="flex-1 bg-cream">
      <ScrollView
        contentContainerStyle={[
          {
            paddingTop: insets.top + spacing[3],
            paddingHorizontal: spacing.screen,
            paddingBottom: layout.tabClearance,
          },
          style,
        ]}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              colors={[colors.primary]}
              onRefresh={onRefresh}
              refreshing={refreshing}
              tintColor={colors.primary}
            />
          ) : undefined
        }
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

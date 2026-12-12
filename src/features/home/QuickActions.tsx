import { CalendarPlus, CreditCard, Sparkles, Users, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { openBooking } from '@/features/booking/navigate';
import { useHomeCopy } from '@/features/home/copy';
import { pushRoute } from '@/features/home/navigate';
import { colors, shadow } from '@/theme/tokens';

const actions: {
  key: 'book' | 'ask' | 'card' | 'family';
  icon: LucideIcon;
  href?: '/check' | '/card' | '/family';
}[] = [
  { key: 'book', icon: CalendarPlus },
  { key: 'ask', icon: Sparkles, href: '/check' },
  { key: 'card', icon: CreditCard, href: '/card' },
  { key: 'family', icon: Users, href: '/family' },
];

export function QuickActions() {
  const text = useHomeCopy();

  return (
    <View className="flex-row" style={{ gap: 10 }}>
      {actions.map((action) => {
        const Icon = action.icon;
        return (
          <PressableScale
            key={action.key}
            accessibilityLabel={text[action.key]}
            containerStyle={{ flex: 1 }}
            onPress={() => (action.href ? pushRoute(action.href) : openBooking())}
            style={{ alignItems: 'center', gap: 8, minHeight: 44 }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 18,
                backgroundColor: colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                ...shadow.card,
              }}
            >
              <Icon color={colors.primary} size={22} strokeWidth={1.75} />
            </View>
            <Text numberOfLines={2} style={{ textAlign: 'center' }} variant="labelSm">
              {text[action.key]}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}

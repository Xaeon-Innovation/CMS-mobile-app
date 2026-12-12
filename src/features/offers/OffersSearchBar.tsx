import { ArrowRight, Search } from 'lucide-react-native';
import { TextInput, View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { useOffersCopy } from '@/features/offers/copy';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { fontFamily } from '@/theme/fonts';
import { colors, radius, shadow } from '@/theme/tokens';

export function OffersSearchBar({
  value,
  onChangeText,
  onSubmit,
}: {
  value: string;
  onChangeText: (value: string) => void;
  onSubmit: () => void;
}) {
  const text = useOffersCopy();
  const locale = useLocaleStore((state) => state.locale);
  const family = locale === 'ar' ? fontFamily.arabic : fontFamily.sans;

  return (
    <View
      style={{
        height: 50,
        borderRadius: radius.pill,
        backgroundColor: colors.surface,
        paddingStart: 16,
        paddingEnd: 6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        ...shadow.card,
      }}
    >
      <Search color={colors.muted} size={18} strokeWidth={1.75} />
      <TextInput
        accessibilityLabel={text.search}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmit}
        placeholder={text.searchPlaceholder}
        placeholderTextColor={colors.faint}
        returnKeyType="search"
        style={{
          flex: 1,
          fontFamily: family,
          fontSize: 15,
          color: colors.ink,
          paddingVertical: 0,
        }}
        value={value}
      />
      <PressableScale
        accessibilityLabel={text.search}
        onPress={onSubmit}
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: colors.primary,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View style={mirrorStyle()}>
          <ArrowRight color={colors.white} size={18} strokeWidth={2.25} />
        </View>
      </PressableScale>
    </View>
  );
}

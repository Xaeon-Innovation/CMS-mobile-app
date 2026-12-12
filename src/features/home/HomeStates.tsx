import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { SkeletonBone } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { useHomeCopy } from '@/features/home/copy';
import { colors, radius } from '@/theme/tokens';

export function OfflineBanner() {
  const text = useHomeCopy();
  return (
    <View
      style={{
        backgroundColor: colors.goldSoft,
        borderRadius: 16,
        paddingHorizontal: 14,
        paddingVertical: 10,
        marginBottom: 16,
      }}
    >
      <Text tone="gold" variant="label">
        {text.offline}
      </Text>
    </View>
  );
}

export function SectionError({ onRetry }: { onRetry: () => void }) {
  const text = useHomeCopy();
  return (
    <View style={{ gap: 10, alignItems: 'flex-start' }}>
      <Text tone="muted" variant="body">
        {text.couldNotLoad}
      </Text>
      <Button label={text.retry} onPress={onRetry} size="sm" variant="soft" />
    </View>
  );
}

export function HeaderSkeleton() {
  return (
    <View className="flex-row items-center" style={{ gap: 12 }}>
      <SkeletonBone height={40} radius={20} width={40} />
      <View style={{ flex: 1, gap: 8 }}>
        <SkeletonBone height={12} width="40%" />
        <SkeletonBone height={16} width="55%" />
      </View>
      <SkeletonBone height={36} radius={18} width={92} />
      <SkeletonBone height={40} radius={20} width={40} />
    </View>
  );
}

export function HeroSkeleton() {
  return <SkeletonBone height={300} radius={radius.sheet} width="100%" />;
}

export function ActionsSkeleton() {
  return (
    <View className="flex-row" style={{ gap: 10 }}>
      {[0, 1, 2, 3].map((item) => (
        <View key={item} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
          <SkeletonBone height={56} radius={18} width={56} />
          <SkeletonBone height={12} width="70%" />
        </View>
      ))}
    </View>
  );
}

export function OfferSkeleton() {
  return (
    <View style={{ gap: 12 }}>
      <SkeletonBone height={18} width="46%" />
      <SkeletonBone height={210} radius={radius.card} width="100%" />
    </View>
  );
}

export function VisitSkeleton() {
  return (
    <View style={{ gap: 12 }}>
      <SkeletonBone height={18} width="40%" />
      <View style={{ backgroundColor: colors.deep, borderRadius: radius.card, padding: 16, gap: 12 }}>
        <View className="flex-row" style={{ gap: 12 }}>
          <SkeletonBone height={62} radius={16} width={56} />
          <View style={{ flex: 1, gap: 8 }}>
            <SkeletonBone height={14} width="48%" />
            <SkeletonBone height={16} width="80%" />
            <SkeletonBone height={12} width="70%" />
          </View>
        </View>
      </View>
    </View>
  );
}

export function TrackersSkeleton() {
  return (
    <View style={{ gap: 12 }}>
      <SkeletonBone height={18} width="42%" />
      <View className="flex-row" style={{ gap: 12 }}>
        <SkeletonBone height={148} radius={radius.card} width="48%" />
        <SkeletonBone height={148} radius={radius.card} width="48%" />
      </View>
      <View className="flex-row" style={{ gap: 12 }}>
        <SkeletonBone height={148} radius={radius.card} width="48%" />
        <SkeletonBone height={148} radius={radius.card} width="48%" />
      </View>
    </View>
  );
}

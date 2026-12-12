import { Droplets, Phone } from 'lucide-react-native';
import { Image } from 'expo-image';
import { Linking, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { getSpecialtyById } from '@/features/booking/fixtures';
import { specialtyIcons } from '@/features/booking/specialty-icons';
import { useCheckCopy } from '@/features/check/copy';
import { emergencyTelUrl } from '@/features/check/emergency';
import {
  formatAssessmentDate,
  urgencyColor,
  urgencyLabel,
  urgencySegments,
} from '@/features/check/format';
import type { AssessResult } from '@/features/check/types';
import type { Offer } from '@/features/home/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow, spacing } from '@/theme/tokens';

type ResultCardProps = {
  result: AssessResult;
  memberName: string;
  createdAt: string;
  offer: Offer | null;
  emergencyNumber: string;
  onBook: () => void;
};

export function ResultCard({
  result,
  memberName,
  createdAt,
  offer,
  emergencyNumber,
  onBook,
}: ResultCardProps) {
  const text = useCheckCopy();
  const locale = useLocaleStore((s) => s.locale);
  const specialty = getSpecialtyById(result.specialtyId);
  const SpecialtyIcon = specialty ? specialtyIcons[specialty.iconKey] : null;
  const filled = urgencySegments(result.urgency);
  const accent = urgencyColor(result.urgency);
  const isEmergency = result.urgency === 'emergency';
  const dateLabel = formatAssessmentDate(createdAt, locale);

  const redFlags = (
    <View
      style={{
        backgroundColor: colors.heartSoft,
        borderRadius: radius.card,
        padding: spacing[4],
        gap: 12,
      }}
    >
      <Text tone="heart" variant="title">
        {text.redFlagTitle}
      </Text>
      <View style={{ gap: 6 }}>
        {result.redFlags.map((flag) => (
          <Text key={flag} tone="ink" variant="bodySm">
            • {flag}
          </Text>
        ))}
      </View>
      <PressableScale
        accessibilityLabel={text.callEmergency}
        onPress={() => void Linking.openURL(emergencyTelUrl(emergencyNumber))}
        style={{
          alignSelf: 'flex-start',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          backgroundColor: colors.heart,
          paddingHorizontal: 14,
          paddingVertical: 10,
          borderRadius: radius.pill,
        }}
      >
        <Phone color={colors.white} size={16} strokeWidth={2} />
        <Text tone="white" variant="label">
          {text.callEmergency} {emergencyNumber}
        </Text>
      </PressableScale>
    </View>
  );

  return (
    <View style={{ gap: 14 }}>
      {isEmergency ? (
        <View
          style={{
            backgroundColor: '#C0453A',
            borderRadius: radius.card,
            padding: spacing[4],
            gap: 8,
          }}
        >
          <Text tone="white" variant="title">
            {text.emergencyBanner}
          </Text>
          <Text tone="white" variant="bodySm">
            {result.summary}
          </Text>
        </View>
      ) : null}

      {!isEmergency ? (
        <View
          style={{
            backgroundColor: colors.primarySoft,
            borderRadius: radius.card,
            padding: spacing[4],
            flexDirection: 'row',
            gap: 12,
            alignItems: 'center',
            ...shadow.card,
          }}
        >
          <Image
            contentFit="contain"
            source={require('../../../assets/bot.png')}
            style={{ width: 64, height: 64 }}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <Text variant="title">{result.summary}</Text>
            <Text tone="muted" variant="labelSm">
              {text.assessmentFor(memberName, dateLabel)}
            </Text>
          </View>
        </View>
      ) : null}

      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: radius.card,
          padding: spacing[4],
          gap: 10,
          ...shadow.card,
        }}
      >
        <Text tone="muted" variant="labelSm">
          {text.urgency}
        </Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {[0, 1, 2, 3].map((index) => (
            <View
              key={index}
              style={{
                flex: 1,
                height: 8,
                borderRadius: 4,
                backgroundColor: index < filled ? accent : colors.line,
              }}
            />
          ))}
        </View>
        <Text style={{ color: accent }} variant="button">
          {urgencyLabel(result.urgency, text)}
        </Text>
      </View>

      {isEmergency ? redFlags : null}

      {!isEmergency && result.selfCare.length > 0 ? (
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.card,
            padding: spacing[4],
            gap: 12,
            ...shadow.card,
          }}
        >
          <Text variant="title">{text.tryFirst}</Text>
          {result.selfCare.map((tip) => (
            <View key={tip} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  backgroundColor: colors.waterSoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Droplets color={colors.water} size={16} strokeWidth={1.75} />
              </View>
              <Text style={{ flex: 1 }} variant="bodySm">
                {tip}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View
        style={{
          backgroundColor: colors.deep,
          borderRadius: radius.card,
          padding: spacing[4],
          gap: 10,
        }}
      >
        <Text tone="white" variant="labelSm">
          {text.suggestedSpecialty}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: 'rgba(255,255,255,0.14)',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {SpecialtyIcon ? <SpecialtyIcon color={colors.white} size={22} strokeWidth={1.75} /> : null}
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text tone="white" variant="title">
              {specialty?.label ?? result.specialtyId}
            </Text>
            {offer ? (
              <Text style={{ color: 'rgba(255,255,255,0.72)' }} variant="labelSm">
                {text.matchingOffer}: {offer.title}
              </Text>
            ) : null}
          </View>
        </View>
      </View>

      <Button
        label={text.bookCheckup(specialty?.label ?? result.specialtyId)}
        onPress={onBook}
      />

      {!isEmergency ? redFlags : null}
    </View>
  );
}

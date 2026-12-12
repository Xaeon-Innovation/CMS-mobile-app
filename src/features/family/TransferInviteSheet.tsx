import { Check } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/ui/Avatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useFamilyCopy } from '@/features/family/copy';
import { maskedPhoneForInvite } from '@/features/family/format';
import type { FamilyMember } from '@/features/family/types';
import { formatPoints } from '@/features/profile/format';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, spacing } from '@/theme/tokens';

type TransferInviteSheetProps = {
  member: FamilyMember | null;
  visible: boolean;
  onClose: () => void;
  onSend: () => void;
  sending?: boolean;
};

export function TransferInviteSheet({
  member,
  visible,
  onClose,
  onSend,
  sending = false,
}: TransferInviteSheetProps) {
  const text = useFamilyCopy();
  const locale = useLocaleStore((s) => s.locale);
  if (!member) return null;

  const name = member.firstName;
  const steps = [
    {
      title: text.step1Title,
      body: text.step1Body(maskedPhoneForInvite(member.phone)),
    },
    {
      title: text.step2Title(name),
      body: text.step2Body,
    },
    {
      title: text.step3Title,
      body: text.step3Body,
    },
  ];

  const checklist = [
    text.moveProfile,
    text.movePoints(formatPoints(member.points, locale)),
    text.moveVisits(member.visitCount),
    text.moveUpcoming,
    text.moveTrackers,
    text.moveMemberNo,
  ];

  return (
    <BottomSheet onClose={onClose} visible={visible}>
      <View style={{ gap: spacing[4] }}>
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <Avatar name={member.fullName} photoUrl={member.photoUrl} size={56} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text variant="title">{text.transferHeader(name)}</Text>
            <Text tone="muted" variant="bodySm">
              {text.transferSub}
            </Text>
          </View>
        </View>

        <View style={{ gap: 0 }}>
          {steps.map((step, index) => (
            <View key={step.title} className="flex-row" style={{ gap: 12 }}>
              <View style={{ alignItems: 'center', width: 28 }}>
                <View
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 14,
                    backgroundColor: colors.primarySoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text tone="primary" variant="labelSm">
                    {index + 1}
                  </Text>
                </View>
                {index < steps.length - 1 ? (
                  <View
                    style={{
                      width: 2,
                      flex: 1,
                      minHeight: 18,
                      backgroundColor: colors.primaryTint,
                      marginVertical: 4,
                    }}
                  />
                ) : null}
              </View>
              <View style={{ flex: 1, gap: 2, paddingBottom: index < steps.length - 1 ? 14 : 0 }}>
                <Text variant="button">{step.title}</Text>
                <Text tone="muted" variant="bodySm">
                  {step.body}
                </Text>
              </View>
            </View>
          ))}
        </View>

        <View style={{ gap: 10 }}>
          <Text variant="title">{text.movesWith}</Text>
          <View className="flex-row flex-wrap" style={{ gap: 8 }}>
            {checklist.map((item) => (
              <View
                key={item}
                className="flex-row items-center"
                style={{
                  width: '47%',
                  gap: 8,
                  paddingVertical: 8,
                  paddingHorizontal: 10,
                  borderRadius: 14,
                  backgroundColor: colors.surface2,
                }}
              >
                <View
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    backgroundColor: colors.primarySoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Check color={colors.primary} size={12} strokeWidth={2.5} />
                </View>
                <Text style={{ flex: 1 }} variant="labelSm">
                  {item}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <Button
          disabled={sending}
          fill
          label={text.sendInvite(name)}
          onPress={onSend}
        />
        <Button label={text.notNow} onPress={onClose} variant="ghost" />
      </View>
    </BottomSheet>
  );
}

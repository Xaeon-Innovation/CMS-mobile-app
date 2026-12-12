import type { LucideIcon } from 'lucide-react-native';
import {
  Droplets,
  HeartPulse,
  IdCard,
  Languages,
  MapPin,
  Phone,
  Shield,
  UserRound,
} from 'lucide-react-native';
import { View } from 'react-native';

import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import {
  bloodAllergiesLine,
  dobGenderLine,
  emergencyLine,
  insuranceLine,
  maskEmiratesId,
  maskPhone,
} from '@/features/profile/format';
import type { EditableInfoField, ProfileInfo } from '@/features/profile/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, shadow, spacing } from '@/theme/tokens';

type InfoSectionProps = {
  info: ProfileInfo;
  onEdit: (field: EditableInfoField) => void;
};

type Row = {
  field: EditableInfoField;
  icon: LucideIcon;
  label: string;
  value: string;
};

export function InfoSection({ info, onEdit }: InfoSectionProps) {
  const text = useProfileCopy();
  const locale = useLocaleStore((state) => state.locale);

  const rows: Row[] = [
    {
      field: 'emiratesId',
      icon: IdCard,
      label: text.nationalId,
      value: maskEmiratesId(info.emiratesId),
    },
    {
      field: 'phone',
      icon: Phone,
      label: text.phone,
      value: maskPhone(info.phone),
    },
    {
      field: 'dateOfBirth',
      icon: UserRound,
      label: text.dobGender,
      value: dobGenderLine(info, locale, text),
    },
    {
      field: 'bloodType',
      icon: Droplets,
      label: text.bloodAllergies,
      value: bloodAllergiesLine(info, text),
    },
    {
      field: 'insurance',
      icon: Shield,
      label: text.insurance,
      value: insuranceLine(info),
    },
    {
      field: 'emergencyContact',
      icon: HeartPulse,
      label: text.emergencyContact,
      value: emergencyLine(info),
    },
    {
      field: 'address',
      icon: MapPin,
      label: text.address,
      value: info.address || '—',
    },
    {
      field: 'preferredLanguage',
      icon: Languages,
      label: text.preferredLanguage,
      value: text.languages[info.preferredLanguage],
    },
  ];

  return (
    <View style={{ gap: 12 }}>
      <Text variant="title">{text.myInformation}</Text>
      <View
        style={{
          backgroundColor: colors.surface,
          borderRadius: 22,
          overflow: 'hidden',
          ...shadow.card,
        }}
      >
        {rows.map((row, index) => {
          const Icon = row.icon;
          return (
            <PressableScale
              key={row.field}
              accessibilityLabel={row.label}
              onPress={() => onEdit(row.field)}
              style={{
                minHeight: 64,
                paddingHorizontal: spacing[4],
                paddingVertical: 12,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                borderTopWidth: index === 0 ? 0 : 1,
                borderTopColor: colors.line,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon color={colors.primary} size={18} strokeWidth={1.75} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text tone="muted" variant="labelSm">
                  {row.label}
                </Text>
                <Text numberOfLines={2} variant="bodySm">
                  {row.value}
                </Text>
              </View>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

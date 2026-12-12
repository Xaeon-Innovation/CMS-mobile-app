import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { useProfileCopy } from '@/features/profile/copy';
import type {
  EditableInfoField,
  PreferredLanguage,
  ProfileGender,
  ProfileInfo,
} from '@/features/profile/types';
import { colors, radius } from '@/theme/tokens';

type EditFieldSheetProps = {
  field: EditableInfoField | null;
  info: ProfileInfo;
  visible: boolean;
  onClose: () => void;
  onSave: (partial: Partial<ProfileInfo>) => void;
};

const genders: ProfileGender[] = ['female', 'male', 'other', 'unspecified'];
const languages: PreferredLanguage[] = ['en', 'ar'];

export function EditFieldSheet({ field, info, visible, onClose, onSave }: EditFieldSheetProps) {
  const text = useProfileCopy();
  const [emiratesId, setEmiratesId] = useState(info.emiratesId);
  const [phone, setPhone] = useState(info.phone);
  const [dateOfBirth, setDateOfBirth] = useState(info.dateOfBirth);
  const [gender, setGender] = useState(info.gender);
  const [bloodType, setBloodType] = useState(info.bloodType);
  const [allergies, setAllergies] = useState(info.allergies);
  const [insuranceProvider, setInsuranceProvider] = useState(info.insuranceProvider);
  const [insurancePlan, setInsurancePlan] = useState(info.insurancePlan);
  const [emergencyName, setEmergencyName] = useState(info.emergencyContactName);
  const [emergencyPhone, setEmergencyPhone] = useState(info.emergencyContactPhone);
  const [address, setAddress] = useState(info.address);
  const [preferredLanguage, setPreferredLanguage] = useState(info.preferredLanguage);

  useEffect(() => {
    if (!visible || !field) return;
    setEmiratesId(info.emiratesId);
    setPhone(info.phone);
    setDateOfBirth(info.dateOfBirth);
    setGender(info.gender);
    setBloodType(info.bloodType);
    setAllergies(info.allergies);
    setInsuranceProvider(info.insuranceProvider);
    setInsurancePlan(info.insurancePlan);
    setEmergencyName(info.emergencyContactName);
    setEmergencyPhone(info.emergencyContactPhone);
    setAddress(info.address);
    setPreferredLanguage(info.preferredLanguage);
  }, [field, info, visible]);

  const title =
    field === 'dateOfBirth'
      ? text.dobGender
      : field === 'bloodType'
        ? text.bloodAllergies
        : field
          ? text.edit[field]
          : '';

  const save = () => {
    if (!field) return;
    const map: Record<EditableInfoField, Partial<ProfileInfo>> = {
      emiratesId: { emiratesId },
      phone: { phone },
      dateOfBirth: { dateOfBirth, gender },
      gender: { gender },
      bloodType: { bloodType, allergies },
      allergies: { allergies },
      insurance: { insuranceProvider, insurancePlan },
      emergencyContact: {
        emergencyContactName: emergencyName,
        emergencyContactPhone: emergencyPhone,
      },
      address: { address },
      preferredLanguage: { preferredLanguage },
    };
    onSave(map[field]);
    onClose();
  };

  return (
    <BottomSheet onClose={onClose} title={title} visible={visible && Boolean(field)}>
      <View style={{ gap: 14, paddingBottom: 8 }}>
        {field === 'emiratesId' ? (
          <Input label={text.edit.emiratesId} onChangeText={setEmiratesId} value={emiratesId} />
        ) : null}
        {field === 'phone' ? (
          <Input
            keyboardType="phone-pad"
            label={text.edit.phone}
            onChangeText={setPhone}
            value={phone}
          />
        ) : null}
        {field === 'dateOfBirth' ? (
          <>
            <Input
              label={text.edit.dateOfBirth}
              onChangeText={setDateOfBirth}
              placeholder="YYYY-MM-DD"
              value={dateOfBirth}
            />
            <ChoiceRow
              label={text.edit.gender}
              onChange={setGender}
              options={genders.map((item) => ({ value: item, label: text.genders[item] }))}
              value={gender}
            />
          </>
        ) : null}
        {field === 'bloodType' ? (
          <>
            <Input label={text.edit.bloodType} onChangeText={setBloodType} value={bloodType} />
            <Input label={text.edit.allergies} onChangeText={setAllergies} value={allergies} />
          </>
        ) : null}
        {field === 'insurance' ? (
          <>
            <Input
              label={text.edit.insuranceProvider}
              onChangeText={setInsuranceProvider}
              value={insuranceProvider}
            />
            <Input
              label={text.edit.insurancePlan}
              onChangeText={setInsurancePlan}
              value={insurancePlan}
            />
          </>
        ) : null}
        {field === 'emergencyContact' ? (
          <>
            <Input
              label={text.edit.emergencyName}
              onChangeText={setEmergencyName}
              value={emergencyName}
            />
            <Input
              keyboardType="phone-pad"
              label={text.edit.emergencyPhone}
              onChangeText={setEmergencyPhone}
              value={emergencyPhone}
            />
          </>
        ) : null}
        {field === 'address' ? (
          <Input label={text.edit.address} multiline onChangeText={setAddress} value={address} />
        ) : null}
        {field === 'preferredLanguage' ? (
          <ChoiceRow
            label={text.edit.preferredLanguage}
            onChange={setPreferredLanguage}
            options={languages.map((item) => ({ value: item, label: text.languages[item] }))}
            value={preferredLanguage}
          />
        ) : null}

        <Button fill label={text.save} onPress={save} />
      </View>
    </BottomSheet>
  );
}

function ChoiceRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={{ gap: 8 }}>
      <Text tone="muted" variant="label">
        {label}
      </Text>
      <View className="flex-row flex-wrap" style={{ gap: 8 }}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <PressableScale
              key={option.value}
              onPress={() => onChange(option.value)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 10,
                borderRadius: radius.pill,
                backgroundColor: selected ? colors.primary : colors.surface2,
              }}
            >
              <Text tone={selected ? 'white' : 'ink'} variant="label">
                {option.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

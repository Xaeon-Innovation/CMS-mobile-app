import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { Camera, ChevronLeft, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/ui/Avatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { BookingStickyCta } from '@/features/booking/BookingStickyCta';
import { postEmiratesIdOcr } from '@/features/family/api';
import { useFamilyCopy } from '@/features/family/copy';
import {
  useCreateMemberMutation,
  useFamilyMemberQuery,
  useRemoveMemberMutation,
  useUpdateMemberMutation,
} from '@/features/family/queries';
import type { MemberInput, MemberRelation } from '@/features/family/types';
import type { ProfileGender } from '@/features/profile/types';
import { track } from '@/lib/analytics';
import { mirrorStyle } from '@/lib/direction';
import { useLocaleStore } from '@/stores/locale-store';
import { useToastStore } from '@/stores/toast-store';
import { fontFamily } from '@/theme/fonts';
import { colors, layout, radius, shadow, spacing, typography } from '@/theme/tokens';

const RELATIONS: Exclude<MemberRelation, 'self'>[] = [
  'spouse',
  'son',
  'daughter',
  'parent',
  'sibling',
  'other',
];

const GENDERS: ProfileGender[] = ['female', 'male', 'other'];

type FormState = {
  relation: Exclude<MemberRelation, 'self'>;
  fullName: string;
  nationalId: string;
  dob: string;
  gender: ProfileGender;
  phone: string;
  bloodType: string;
  allergies: string;
  photoUrl: string | null;
};

const emptyForm: FormState = {
  relation: 'spouse',
  fullName: '',
  nationalId: '',
  dob: '',
  gender: 'female',
  phone: '',
  bloodType: '',
  allergies: '',
  photoUrl: null,
};

export function MemberEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = Boolean(id);
  const text = useFamilyCopy();
  const locale = useLocaleStore((s) => s.locale);
  const insets = useSafeAreaInsets();
  const showToast = useToastStore((s) => s.show);
  const inputFont = locale === 'ar' ? fontFamily.arabic : fontFamily.sans;

  const existing = useFamilyMemberQuery(id ?? null);
  const create = useCreateMemberMutation();
  const update = useUpdateMemberMutation();
  const remove = useRemoveMemberMutation();

  const [form, setForm] = useState<FormState>(emptyForm);
  const [idError, setIdError] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [removeOpen, setRemoveOpen] = useState(false);
  const [hydrated, setHydrated] = useState(!isEdit);

  useEffect(() => {
    if (!isEdit || !existing.data) return;
    const m = existing.data;
    setForm({
      relation: m.relation === 'self' ? 'other' : m.relation,
      fullName: m.fullName,
      nationalId: m.nationalId,
      dob: m.dob,
      gender: m.gender,
      phone: m.phone ?? '',
      bloodType: m.bloodType ?? '',
      allergies: m.allergies.join(', '),
      photoUrl: m.photoUrl ?? null,
    });
    setHydrated(true);
  }, [existing.data, isEdit]);

  const patch = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key === 'nationalId') setIdError(null);
  };

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/family');
  };

  const pickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      patch('photoUrl', result.assets[0].uri);
    }
  };

  const scanId = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      // Fall back to library for simulators / denied camera.
      const lib = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!lib.granted) return;
    }
    const result = permission.granted
      ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });

    if (result.canceled || !result.assets[0]?.uri) return;

    setOcrBusy(true);
    showToast(text.ocrScanning);
    try {
      const ocr = await postEmiratesIdOcr(result.assets[0].uri);
      setForm((prev) => ({
        ...prev,
        fullName: ocr.fullName ?? prev.fullName,
        nationalId: ocr.nationalId ?? prev.nationalId,
        dob: ocr.dob ?? prev.dob,
        gender: ocr.gender ?? prev.gender,
      }));
      showToast(text.ocrDone);
    } catch {
      showToast(text.ocrFailed);
    } finally {
      setOcrBusy(false);
    }
  };

  const toInput = (): MemberInput => ({
    relation: form.relation,
    fullName: form.fullName.trim(),
    nationalId: form.nationalId.trim(),
    dob: form.dob.trim(),
    gender: form.gender,
    phone: form.phone.trim() || undefined,
    bloodType: form.bloodType.trim() || undefined,
    allergies: form.allergies
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    photoUrl: form.photoUrl,
  });

  const canSave =
    form.fullName.trim().length > 1 &&
    form.nationalId.trim().length > 4 &&
    form.dob.trim().length > 0;

  const onSave = () => {
    if (!canSave) return;
    const input = toInput();
    const onError = (error: unknown) => {
      const message = error instanceof Error ? error.message : '';
      const code = (error as { code?: string }).code;
      if (code === 'NATIONAL_ID_TAKEN' || message === 'NATIONAL_ID_TAKEN') {
        setIdError(text.idTaken);
      }
    };

    if (isEdit && id) {
      update.mutate(
        { id, input },
        {
          onSuccess: () => {
            router.back();
          },
          onError,
        },
      );
    } else {
      create.mutate(input, {
        onSuccess: (member) => {
          track('member_added', { memberId: member.id, relation: member.relation });
          router.replace({ pathname: '/family/[id]', params: { id: member.id } });
        },
        onError,
      });
    }
  };

  const saving = create.isPending || update.isPending;

  if (isEdit && !hydrated) {
    return (
      <View className="flex-1 bg-cream items-center justify-center">
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-cream">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{
            paddingTop: insets.top + spacing[3],
            paddingHorizontal: spacing.screen,
            paddingBottom: 120,
            gap: spacing[4],
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View className="flex-row items-center" style={{ minHeight: layout.iconButton, gap: 12 }}>
            <PressableScale
              accessibilityLabel={text.close}
              onPress={goBack}
              style={{
                width: layout.iconButton,
                height: layout.iconButton,
                borderRadius: layout.iconButton / 2,
                backgroundColor: colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                ...shadow.icon,
              }}
            >
              <View style={mirrorStyle()}>
                <ChevronLeft color={colors.ink} size={18} strokeWidth={1.75} />
              </View>
            </PressableScale>
            <Text style={{ flex: 1 }} variant="title">
              {isEdit ? text.editMember : text.addMember}
            </Text>
          </View>

          <PressableScale
            accessibilityLabel={text.photo}
            onPress={() => {
              void pickPhoto();
            }}
            style={{ alignSelf: 'center', alignItems: 'center', gap: 8 }}
          >
            {form.photoUrl ? (
              <Avatar name={form.fullName || 'M'} photoUrl={form.photoUrl} size={72} />
            ) : (
              <View
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 36,
                  borderWidth: 1.5,
                  borderStyle: 'dashed',
                  borderColor: colors.line,
                  backgroundColor: colors.surface2,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Plus color={colors.primary} size={22} strokeWidth={2} />
              </View>
            )}
            <Text tone="primary" variant="labelSm">
              {text.photo}
            </Text>
          </PressableScale>

          <View style={{ gap: 8 }}>
            <Text tone="muted" variant="label">
              {text.relation}
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {RELATIONS.map((item) => {
                const selected = item === form.relation;
                return (
                  <PressableScale
                    key={item}
                    onPress={() => patch('relation', item)}
                    style={{
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      borderRadius: radius.pill,
                      backgroundColor: selected ? colors.primary : colors.surface2,
                    }}
                  >
                    <Text tone={selected ? 'white' : 'ink'} variant="label">
                      {text.relations[item]}
                    </Text>
                  </PressableScale>
                );
              })}
            </View>
          </View>

          <Input
            autoCapitalize="words"
            label={text.fullName}
            onChangeText={(v) => patch('fullName', v)}
            value={form.fullName}
          />

          <View style={{ gap: 6 }}>
            <View className="flex-row items-center justify-between">
              <Text tone="muted" variant="label">
                {text.nationalId}
              </Text>
              <PressableScale
                accessibilityLabel={text.scanId}
                disabled={ocrBusy}
                onPress={() => {
                  void scanId();
                }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: radius.pill,
                  backgroundColor: colors.primarySoft,
                }}
              >
                <Camera color={colors.primary} size={14} strokeWidth={2} />
                <Text tone="primary" variant="labelSm">
                  {text.scanId}
                </Text>
              </PressableScale>
            </View>
            <View
              style={{
                minHeight: layout.inputHeight,
                borderRadius: radius.input,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: ocrBusy ? colors.primarySoft : colors.surface,
                borderWidth: 1,
                borderColor: idError ? colors.heart : colors.line,
              }}
            >
              <TextInput
                accessibilityLabel={text.nationalId}
                keyboardType="numbers-and-punctuation"
                onChangeText={(v) => patch('nationalId', v)}
                placeholder="784-····-·······-·"
                placeholderTextColor={colors.faint}
                style={{
                  flex: 1,
                  fontFamily: inputFont,
                  fontSize: typography.body,
                  color: colors.ink,
                  paddingVertical: 0,
                }}
                value={form.nationalId}
              />
            </View>
            {idError ? (
              <Text tone="heart" variant="labelSm">
                {idError}
              </Text>
            ) : null}
          </View>

          <View className="flex-row" style={{ gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label={text.dob}
                onChangeText={(v) => patch('dob', v)}
                placeholder="YYYY-MM-DD"
                value={form.dob}
              />
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text tone="muted" variant="label">
                {text.gender}
              </Text>
              <View className="flex-row flex-wrap" style={{ gap: 6 }}>
                {GENDERS.map((g) => {
                  const selected = form.gender === g;
                  return (
                    <PressableScale
                      key={g}
                      onPress={() => patch('gender', g)}
                      style={{
                        paddingHorizontal: 12,
                        paddingVertical: 12,
                        borderRadius: radius.pill,
                        backgroundColor: selected ? colors.primary : colors.surface,
                        borderWidth: 1,
                        borderColor: selected ? colors.primary : colors.line,
                      }}
                    >
                      <Text tone={selected ? 'white' : 'ink'} variant="labelSm">
                        {text.genders[g]}
                      </Text>
                    </PressableScale>
                  );
                })}
              </View>
            </View>
          </View>

          <Input
            keyboardType="phone-pad"
            label={text.phone}
            onChangeText={(v) => patch('phone', v)}
            optional
            optionalLabel={text.phoneOptional}
            placeholder={text.phoneHint}
            value={form.phone}
          />

          <View className="flex-row" style={{ gap: 10 }}>
            <View style={{ flex: 1 }}>
              <Input
                label={text.bloodType}
                onChangeText={(v) => patch('bloodType', v)}
                placeholder="O+"
                value={form.bloodType}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Input
                label={text.allergies}
                onChangeText={(v) => patch('allergies', v)}
                placeholder={text.none}
                value={form.allergies}
              />
            </View>
          </View>

          {!isEdit ? (
            <View
              style={{
                backgroundColor: colors.primarySoft,
                borderRadius: 16,
                padding: spacing[4],
              }}
            >
              <Text tone="primary" variant="bodySm">
                {text.newMemberBanner(form.fullName.trim().split(/\s+/)[0] || '')}
              </Text>
            </View>
          ) : (
            <Button
              label={text.removeMember}
              onPress={() => setRemoveOpen(true)}
              variant="ghost"
            />
          )}
        </ScrollView>

        <BookingStickyCta>
          <Button
            disabled={!canSave || saving}
            fill
            label={text.saveMember}
            onPress={onSave}
          />
        </BookingStickyCta>
      </KeyboardAvoidingView>

      <BottomSheet
        onClose={() => setRemoveOpen(false)}
        title={text.removeTitle}
        visible={removeOpen}
      >
        <View style={{ gap: 14 }}>
          <Text tone="muted" variant="body">
            {text.removeBody(form.fullName || 'Member')}
          </Text>
          <Button
            label={text.removeConfirm}
            onPress={() => {
              if (!id) return;
              remove.mutate(id, {
                onSuccess: () => {
                  setRemoveOpen(false);
                  router.replace('/family');
                },
              });
            }}
          />
          <Button label={text.keepMember} onPress={() => setRemoveOpen(false)} variant="soft" />
        </View>
      </BottomSheet>
    </View>
  );
}

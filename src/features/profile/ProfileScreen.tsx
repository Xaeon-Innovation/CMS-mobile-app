import { router, type Href } from 'expo-router';
import { Settings, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { SkeletonCard, SkeletonHero } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { EditFieldSheet } from '@/features/profile/EditFieldSheet';
import { FamilyStrip } from '@/features/profile/FamilyStrip';
import { InfoSection } from '@/features/profile/InfoSection';
import { MembershipCard } from '@/features/profile/MembershipCard';
import { SettingsSection } from '@/features/profile/SettingsSection';
import { useProfileCopy } from '@/features/profile/copy';
import { useProfileQuery, useQrTokenQuery, useUpdateProfileMutation } from '@/features/profile/queries';
import type { EditableInfoField } from '@/features/profile/types';
import { isApiConfigured } from '@/lib/api-config';
import { useAuthStore } from '@/stores/auth-store';
import { useLocaleStore } from '@/stores/locale-store';
import { useToastStore } from '@/stores/toast-store';
import { layout, spacing } from '@/theme/tokens';

export function ProfileScreen() {
  const text = useProfileCopy();
  const { t } = useTranslation();
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);
  const showToast = useToastStore((state) => state.show);
  const logout = useAuthStore((state) => state.logout);
  const profile = useProfileQuery();
  const mutation = useUpdateProfileMutation();

  const memberId = profile.data?.member.id ?? null;
  const qr = useQrTokenQuery(memberId, Boolean(memberId));

  const [editField, setEditField] = useState<EditableInfoField | null>(null);
  const [infoSheet, setInfoSheet] = useState<'privacy' | 'help' | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const refreshing = profile.isRefetching && !profile.isPending;

  const openScan = (memberIdOverride?: string) => {
    const id = memberIdOverride ?? memberId;
    router.push(id ? { pathname: '/card', params: { memberId: id } } : '/card');
  };

  return (
    <Screen
      onRefresh={() => {
        void profile.refetch();
      }}
      refreshing={refreshing}
      style={{ gap: spacing.section }}
    >
      <View className="flex-row items-center justify-between" style={{ minHeight: layout.iconButton }}>
        <Text variant="display">{text.title}</Text>
        <IconButton
          accessibilityLabel={text.settings}
          icon={Settings}
          onPress={() => setSettingsOpen(true)}
        />
      </View>

      {profile.isError && !profile.data ? (
        <ErrorState
          body={t('profile.errorBody')}
          onRetry={() => void profile.refetch()}
          title={t('profile.errorTitle')}
        />
      ) : profile.isPending && !profile.data ? (
        <View style={{ gap: 12 }}>
          <SkeletonHero />
          <SkeletonCard />
          <SkeletonCard />
        </View>
      ) : profile.data ? (
        <>
          <View style={{ gap: 12 }}>
            <MembershipCard
              member={profile.data.member}
              onPress={() => openScan(profile.data.member.id)}
              qrValue={qr.data?.token ?? profile.data.member.membershipNo}
              thresholds={profile.data.tierThresholds}
            />
            <View className="flex-row" style={{ gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Button
                  fill
                  label={text.showToScan}
                  onPress={() => openScan(profile.data.member.id)}
                  size="sm"
                  variant="soft"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  fill
                  icon={Wallet}
                  label={text.addToWallet}
                  onPress={() => showToast(text.walletSoon)}
                  size="sm"
                  variant="soft"
                />
              </View>
            </View>
          </View>

          <FamilyStrip
            members={[profile.data.member, ...profile.data.family]}
            onAdd={() => router.push('/family/edit')}
            onManage={() => router.push('/family')}
            onMemberPress={(member) =>
              router.push({ pathname: '/family/[id]', params: { id: member.id } })
            }
          />

          <InfoSection info={profile.data.info} onEdit={setEditField} />

          <SettingsSection
            locale={locale}
            onHelp={() => setInfoSheet('help')}
            onLanguage={() => {
              void setLocale(locale === 'en' ? 'ar' : 'en');
            }}
            onLogOut={() => {
              if (isApiConfigured()) {
                void logout().then(() => {
                  showToast(text.loggedOut);
                  router.replace('/auth/login' as Href);
                });
                return;
              }
              showToast(text.loggedOut);
            }}
            onNotifications={() => router.push('/notifications')}
            onPrivacy={() => setInfoSheet('privacy')}
          />
        </>
      ) : null}

      {profile.data ? (
        <EditFieldSheet
          field={editField}
          info={profile.data.info}
          onClose={() => setEditField(null)}
          onSave={(partial) => mutation.mutate(partial)}
          visible={Boolean(editField)}
        />
      ) : null}

      <BottomSheet
        onClose={() => setInfoSheet(null)}
        title={infoSheet === 'help' ? text.help : text.privacy}
        visible={Boolean(infoSheet)}
      >
        <Text tone="muted" variant="body">
          {infoSheet === 'help' ? text.helpBody : text.privacyBody}
        </Text>
      </BottomSheet>

      <BottomSheet onClose={() => setSettingsOpen(false)} title={text.settings} visible={settingsOpen}>
        <View style={{ gap: 10, paddingBottom: 8 }}>
          <Button
            fill
            label={`${text.language}: ${locale === 'ar' ? text.arabic : text.english}`}
            onPress={() => {
              void setLocale(locale === 'en' ? 'ar' : 'en');
              setSettingsOpen(false);
            }}
            variant="soft"
          />
          <Button
            fill
            label={text.notifications}
            onPress={() => {
              setSettingsOpen(false);
              router.push('/notifications');
            }}
            variant="white"
          />
        </View>
      </BottomSheet>
    </Screen>
  );
}

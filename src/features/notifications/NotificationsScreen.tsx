import { router } from 'expo-router';
import { Bell, ChevronLeft, SlidersHorizontal, Users } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  RefreshControl,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTranslation } from 'react-i18next';

import { Avatar } from '@/components/ui/Avatar';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { Text } from '@/components/ui/Text';
import { NOTIFICATION_CATALOG } from '@/features/notifications/catalog';
import { CelebrationCard } from '@/features/notifications/CelebrationCard';
import { useNotificationsCopy } from '@/features/notifications/copy';
import { openNotificationRoute } from '@/features/notifications/delivery/deep-link';
import { syncAppBadge } from '@/features/notifications/delivery/badge';
import { groupBySection } from '@/features/notifications/format';
import { NotificationCard } from '@/features/notifications/NotificationCard';
import { restoreNotification } from '@/features/notifications/api';
import {
  useDeleteNotificationMutation,
  useDisableTypeMutation,
  useMarkAllReadMutation,
  useMarkReadMutation,
  useNotificationActionMutation,
  useNotificationMembersQuery,
  useNotificationsInfiniteQuery,
  useUnreadCountQuery,
} from '@/features/notifications/queries';
import { useNotificationsStore } from '@/features/notifications/store';
import { trackNotification } from '@/features/notifications/analytics';
import type { NotificationActionId, NotificationItem } from '@/features/notifications/types';
import { UpNextCard } from '@/features/notifications/UpNextCard';
import { mirrorStyle } from '@/lib/direction';
import { useToastStore } from '@/stores/toast-store';
import { colors, layout, spacing } from '@/theme/tokens';

type ListRow =
  | { kind: 'upNext'; item: NotificationItem }
  | { kind: 'celebration'; item: NotificationItem }
  | { kind: 'section'; key: string; label: string }
  | { kind: 'card'; item: NotificationItem };

export function NotificationsScreen() {
  const text = useNotificationsCopy();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const showToast = useToastStore((s) => s.show);
  const category = useNotificationsStore((s) => s.category);
  const memberId = useNotificationsStore((s) => s.memberId);
  const setCategory = useNotificationsStore((s) => s.setCategory);
  const setMemberId = useNotificationsStore((s) => s.setMemberId);
  const permissionStatus = useNotificationsStore((s) => s.permissionStatus);
  const permissionBannerDismissed = useNotificationsStore((s) => s.permissionBannerDismissed);
  const dismissPermissionBanner = useNotificationsStore((s) => s.dismissPermissionBanner);
  const [memberSheet, setMemberSheet] = useState(false);

  const query = useNotificationsInfiniteQuery(category, memberId);
  const unreadQuery = useUnreadCountQuery();
  const membersQuery = useNotificationMembersQuery();
  const markRead = useMarkReadMutation();
  const markAll = useMarkAllReadMutation();
  const remove = useDeleteNotificationMutation();
  const disableType = useDisableTypeMutation();
  const actionMut = useNotificationActionMutation();

  const pages = query.data?.pages ?? [];
  const items = useMemo(() => pages.flatMap((p) => p.items), [pages]);
  const unreadByCategory = pages[0]?.unreadByCategory;
  const upNext = pages[0]?.upNext ?? null;

  const rows = useMemo(() => {
    const list: ListRow[] = [];
    if (upNext && category === 'all' && !memberId) {
      list.push({ kind: 'upNext', item: upNext });
    }
    const celebration = items.find((item) => item.celebration && !item.readAt);
    if (celebration) list.push({ kind: 'celebration', item: celebration });

    const grouped = groupBySection(
      items.filter((item) => item.id !== upNext?.id && !item.celebration),
    );
    for (const group of grouped) {
      list.push({
        kind: 'section',
        key: group.key,
        label: text.sections[group.key],
      });
      for (const item of group.items) {
        list.push({ kind: 'card', item });
      }
    }
    return list;
  }, [category, items, memberId, text.sections, upNext]);

  const filterOptions = (['all', 'visits', 'health', 'offers', 'rewards', 'account'] as const).map(
    (key) => ({
      value: key,
      label: text.filters[key],
      count: unreadByCategory?.[key] ?? 0,
    }),
  );

  async function openItem(item: NotificationItem) {
    if (!item.readAt) {
      await markRead.mutateAsync({ id: item.id, read: true });
      const count = Math.max(0, (unreadQuery.data?.count ?? 1) - 1);
      await syncAppBadge(count);
    }
    openNotificationRoute({
      type: item.type,
      route: item.route,
      params: item.params,
      memberId: item.memberId,
      notificationId: item.id,
      offerId: typeof item.data.offerId === 'string' ? item.data.offerId : undefined,
      visitId:
        typeof item.data.visitId === 'string'
          ? item.data.visitId
          : item.params?.id,
      token: typeof item.data.token === 'string' ? item.data.token : undefined,
    });
  }

  function handleAction(item: NotificationItem, actionId: NotificationActionId) {
    void actionMut.mutateAsync({ id: item.id, actionId });
    if (actionId === 'add_water_250') showToast(text.waterLogged);
    if (actionId === 'taken') showToast(text.medicationTaken);
    if (actionId === 'snooze_10' || actionId === 'snooze_30') showToast(text.snoozed);
    if (actionId === 'rate_visit') showToast(text.rated);
    if (actionId === 'directions') {
      void Linking.openURL('https://maps.google.com/?q=Palm+Crest');
    }
    if (actionId === 'reschedule' || actionId === 'book_follow_up') {
      openNotificationRoute({ route: '/book/who', params: item.params });
    }
    if (actionId === 'show_card') openNotificationRoute({ route: '/card' });
    if (actionId === 'view_offer') {
      const offerId =
        typeof item.data.offerId === 'string'
          ? item.data.offerId
          : item.params?.id ?? item.params?.offerId;
      openNotificationRoute({
        type: item.type,
        route: offerId ? '/offer/[id]' : '/(tabs)/offers',
        offerId,
        params: offerId ? { id: offerId } : undefined,
      });
    }
    if (actionId === 'ai_worse') {
      openNotificationRoute({ route: '/(tabs)/check', params: { context: 'worse' } });
    }
  }

  const showPermissionBanner =
    (permissionStatus === 'denied' || permissionStatus === 'undetermined') &&
    !permissionBannerDismissed;

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }

  return (
    <View className="flex-1 bg-cream" style={{ paddingTop: insets.top + spacing[2] }}>
      <View
        className="flex-row items-center"
        style={{ paddingHorizontal: spacing.screen, marginBottom: 12, gap: 8 }}
      >
        <IconButton
          accessibilityLabel={t('common.back')}
          icon={ChevronLeft}
          onPress={goBack}
          style={mirrorStyle()}
        />
        <Text style={{ flex: 1, textAlign: 'center' }} variant="title">
          {text.title}
        </Text>
        <IconButton
          accessibilityLabel={text.settingsTitle}
          icon={SlidersHorizontal}
          onPress={() => router.push('/notifications/settings')}
        />
      </View>

      <View style={{ paddingHorizontal: spacing.screen, marginBottom: 10 }}>
        <View className="flex-row items-center" style={{ gap: 8 }}>
          <FlatList
            horizontal
            data={filterOptions}
            keyExtractor={(item) => item.value}
            showsHorizontalScrollIndicator={false}
            style={{ flex: 1 }}
            contentContainerStyle={{ gap: 8 }}
            renderItem={({ item }) => {
              const selected = category === item.value;
              return (
                <PressableScale
                  onPress={() => setCategory(item.value)}
                  style={{
                    minHeight: layout.touch,
                    paddingHorizontal: 14,
                    borderRadius: 999,
                    backgroundColor: selected ? colors.deep : colors.surface,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <Text tone={selected ? 'white' : 'ink'} variant="label">
                    {item.label}
                  </Text>
                  {item.count > 0 ? (
                    <View
                      style={{
                        minWidth: 18,
                        height: 18,
                        paddingHorizontal: 5,
                        borderRadius: 9,
                        backgroundColor: selected ? 'rgba(255,255,255,0.22)' : colors.primarySoft,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text
                        tone={selected ? 'white' : 'primary'}
                        variant="labelSm"
                        style={{ fontSize: 11, lineHeight: 14 }}
                      >
                        {item.count}
                      </Text>
                    </View>
                  ) : null}
                </PressableScale>
              );
            }}
          />
          <PressableScale
            accessibilityLabel={text.memberFilter}
            onPress={() => setMemberSheet(true)}
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.surface,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Users color={colors.ink} size={18} strokeWidth={1.75} />
          </PressableScale>
        </View>
      </View>

      {showPermissionBanner ? (
        <View
          style={{
            marginHorizontal: spacing.screen,
            marginBottom: 10,
            backgroundColor: colors.heartSoft,
            borderRadius: 16,
            padding: 12,
            gap: 10,
          }}
        >
          <Text variant="bodySm">{text.permissionBanner}</Text>
          <View className="flex-row" style={{ gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Button
                fill
                label={text.turnOn}
                onPress={() => void Linking.openSettings()}
                size="sm"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                fill
                label={text.dismiss}
                onPress={() => void dismissPermissionBanner()}
                size="sm"
                variant="ghost"
              />
            </View>
          </View>
        </View>
      ) : null}

      <View
        className="flex-row items-center justify-end"
        style={{ paddingHorizontal: spacing.screen, marginBottom: 8 }}
      >
        <PressableScale
          accessibilityLabel={text.markAllRead}
          onPress={() => {
            void markAll.mutateAsync().then(() => syncAppBadge(0));
          }}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Text tone="primary" variant="label">
            {text.markAllRead}
          </Text>
        </PressableScale>
      </View>

      {query.isError ? (
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen }}>
          <ErrorState
            body={t('notifications.errorBody')}
            onRetry={() => void query.refetch()}
            title={t('notifications.errorTitle')}
          />
        </View>
      ) : query.isLoading ? (
        <View style={{ paddingHorizontal: spacing.screen, gap: 10 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </View>
      ) : rows.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', paddingHorizontal: spacing.screen }}>
          <EmptyState
            actionLabel={text.openSettings}
            body={text.emptyBody}
            illustration={require('../../../assets/bot.png')}
            onAction={() => router.push('/notifications/settings')}
            title={text.allCaughtUp}
          />
        </View>
      ) : (
        <FlatList
          contentContainerStyle={{
            paddingHorizontal: spacing.screen,
            paddingBottom: insets.bottom + 24,
            gap: 10,
          }}
          data={rows}
          keyExtractor={(row, index) => {
            if (row.kind === 'section') return `section-${row.key}`;
            if (row.kind === 'upNext') return `up-${row.item.id}`;
            if (row.kind === 'celebration') return `cele-${row.item.id}`;
            return row.item.id;
          }}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetchingNextPage) {
              void query.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          refreshControl={
            <RefreshControl
              colors={[colors.primary]}
              onRefresh={() => void query.refetch()}
              refreshing={query.isRefetching && !query.isFetchingNextPage}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item: row }) => {
            if (row.kind === 'section') {
              return (
                <Text
                  tone="faint"
                  variant="labelSm"
                  style={{ marginTop: 6, letterSpacing: 0.6, textTransform: 'uppercase' }}
                >
                  {row.label}
                </Text>
              );
            }
            if (row.kind === 'upNext') {
              return (
                <UpNextCard
                  item={row.item}
                  onDirections={() => handleAction(row.item, 'directions')}
                  onPress={() => void openItem(row.item)}
                />
              );
            }
            if (row.kind === 'celebration') {
              return <CelebrationCard item={row.item} onPress={() => void openItem(row.item)} />;
            }
            const item = row.item;
            return (
              <NotificationCard
                item={item}
                onAction={(actionId) => handleAction(item, actionId)}
                onDelete={() => {
                  const id = item.id;
                  void remove.mutateAsync(id);
                  trackNotification('notification_dismissed', { id });
                  showToast(text.deleted, {
                    label: text.undo,
                    onPress: () => {
                      void restoreNotification(id).then(() => query.refetch());
                    },
                  });
                }}
                onDisableType={() => {
                  if (!NOTIFICATION_CATALOG[item.type].canDisable) return;
                  void disableType.mutateAsync(item.type);
                  trackNotification('notification_disabled_from_longpress', { type: item.type });
                  showToast(text.typeDisabled);
                }}
                onPress={() => void openItem(item)}
                onToggleRead={() => {
                  const nextRead = !item.readAt;
                  void markRead.mutateAsync({ id: item.id, read: nextRead });
                  showToast(nextRead ? text.markedRead : text.markedUnread);
                }}
              />
            );
          }}
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
            ) : null
          }
        />
      )}

      <BottomSheet
        onClose={() => setMemberSheet(false)}
        title={text.memberFilter}
        visible={memberSheet}
      >
        <View style={{ gap: 8 }}>
          <MemberOption
            active={memberId === null}
            label={text.everyone}
            onPress={() => {
              setMemberId(null);
              setMemberSheet(false);
            }}
          />
          {(membersQuery.data ?? []).map((member) => (
            <MemberOption
              key={member.id}
              active={memberId === member.id}
              label={member.isSelf ? text.me : member.firstName}
              name={member.name}
              photoUrl={member.photoUrl}
              onPress={() => {
                setMemberId(member.id);
                setMemberSheet(false);
              }}
            />
          ))}
        </View>
      </BottomSheet>
    </View>
  );
}

function MemberOption({
  label,
  name,
  photoUrl,
  active,
  onPress,
}: {
  label: string;
  name?: string;
  photoUrl?: string | null;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      style={{
        minHeight: 52,
        borderRadius: 16,
        paddingHorizontal: 12,
        backgroundColor: active ? colors.primarySoft : colors.surface2,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
      }}
    >
      {name ? <Avatar name={name} photoUrl={photoUrl} size={32} /> : <Bell color={colors.primary} size={18} />}
      <Text variant="bodySm">{label}</Text>
    </PressableScale>
  );
}

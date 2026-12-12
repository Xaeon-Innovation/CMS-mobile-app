import { Image } from 'expo-image';
import { useRef } from 'react';
import { Linking, View } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';

import { Avatar } from '@/components/ui/Avatar';
import { PressableScale } from '@/components/ui/PressableScale';
import { Text } from '@/components/ui/Text';
import { categoryAccent, NOTIFICATION_CATALOG } from '@/features/notifications/catalog';
import { useNotificationsCopy } from '@/features/notifications/copy';
import { localizedBody, localizedTitle, relativeTime } from '@/features/notifications/format';
import type { NotificationActionId, NotificationItem } from '@/features/notifications/types';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, shadow } from '@/theme/tokens';

type Props = {
  item: NotificationItem;
  onPress: () => void;
  onToggleRead: () => void;
  onDelete: () => void;
  onDisableType: () => void;
  onAction: (actionId: NotificationActionId) => void;
};

export function NotificationCard({
  item,
  onPress,
  onToggleRead,
  onDelete,
  onDisableType,
  onAction,
}: Props) {
  const text = useNotificationsCopy();
  const locale = useLocaleStore((s) => s.locale);
  const swipeRef = useRef<Swipeable>(null);
  const unread = !item.readAt;
  const catalog = NOTIFICATION_CATALOG[item.type];
  const Icon = catalog.icon;
  const accent =
    item.priority === 'urgent'
      ? categoryAccent('urgent')
      : categoryAccent(item.category);
  const title = localizedTitle(item, locale);
  const body = localizedBody(item, locale);
  const hasActions = Boolean(item.actions?.length);

  const left = () => (
    <PressableScale
      accessibilityLabel={unread ? text.markedRead : text.markedUnread}
      onPress={() => {
        swipeRef.current?.close();
        onToggleRead();
      }}
      style={{
        width: 84,
        marginEnd: 8,
        borderRadius: 20,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 8,
      }}
    >
      <Text style={{ textAlign: 'center' }} tone="white" variant="labelSm">
        {unread ? text.markedRead : text.markedUnread}
      </Text>
    </PressableScale>
  );

  const right = () => (
    <PressableScale
      accessibilityLabel={text.deleted}
      onPress={() => {
        swipeRef.current?.close();
        onDelete();
      }}
      style={{
        width: 76,
        marginStart: 8,
        borderRadius: 20,
        backgroundColor: colors.heart,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text tone="white" variant="labelSm">
        {text.deleted}
      </Text>
    </PressableScale>
  );

  return (
    <Swipeable
      overshootLeft={false}
      overshootRight={false}
      ref={swipeRef}
      renderLeftActions={left}
      renderRightActions={right}
    >
      <View
        style={{
          backgroundColor: unread ? colors.primarySoft : colors.surface,
          borderRadius: 20,
          padding: 14,
          gap: hasActions ? 10 : 0,
          ...shadow.card,
        }}
      >
        {unread ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 10,
              end: 10,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: colors.primary,
              zIndex: 1,
            }}
          />
        ) : null}

        {/* Main tap target — actions stay as siblings so web never nests <button> */}
        <PressableScale
          accessibilityLabel={title}
          onLongPress={catalog.canDisable ? onDisableType : undefined}
          onPress={onPress}
          style={{
            flexDirection: 'row',
            gap: 12,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 14,
              backgroundColor: accent.bg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon color={accent.fg} size={18} strokeWidth={1.75} />
          </View>

          <View style={{ flex: 1, gap: 4, paddingEnd: item.imageUrl ? 4 : 10 }}>
            <Text numberOfLines={1} variant="button" style={{ fontSize: 14, lineHeight: 18 }}>
              {title}
            </Text>
            <Text
              numberOfLines={2}
              tone="muted"
              variant="label"
              style={{ fontSize: 13, lineHeight: 18 }}
            >
              {body}
            </Text>
            <View className="flex-row items-center" style={{ gap: 6, marginTop: 2 }}>
              <Avatar name={item.member.name} photoUrl={item.member.photoUrl} size={22} />
              <Text tone="faint" variant="labelSm">
                {item.member.isSelf ? text.me : item.member.firstName} ·{' '}
                {relativeTime(item.createdAt, text)}
              </Text>
            </View>
          </View>

          {item.imageUrl ? (
            <Image
              contentFit="cover"
              source={{ uri: item.imageUrl }}
              style={{ width: 64, height: 64, borderRadius: 14 }}
            />
          ) : null}
        </PressableScale>

        {hasActions ? (
          <View className="flex-row flex-wrap" style={{ gap: 6, paddingStart: 52 }}>
            {item.actions!.map((action) => (
              <PressableScale
                key={action.id}
                onPress={() => {
                  if (action.id === 'call_driver') {
                    const phone = String(item.data.phone ?? '');
                    if (phone) void Linking.openURL(`tel:${phone}`);
                  }
                  onAction(action.id);
                }}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: radius.pill,
                  backgroundColor: colors.surface,
                  borderWidth: 1,
                  borderColor: colors.line,
                }}
              >
                <Text tone="primary" variant="labelSm">
                  {text.actions[action.id]}
                </Text>
              </PressableScale>
            ))}
          </View>
        ) : null}
      </View>
    </Swipeable>
  );
}

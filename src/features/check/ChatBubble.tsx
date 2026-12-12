import { Image } from 'expo-image';
import { View } from 'react-native';

import { Text } from '@/components/ui/Text';
import type { ChatMessage } from '@/features/check/types';
import { colors, radius, shadow } from '@/theme/tokens';

export function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <View
      style={{
        alignSelf: isUser ? 'flex-end' : 'flex-start',
        maxWidth: '84%',
        backgroundColor: isUser ? colors.primary : colors.surface,
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 18,
        borderBottomEndRadius: isUser ? 6 : 18,
        borderBottomStartRadius: isUser ? 18 : 6,
        gap: 8,
        ...(isUser ? {} : shadow.card),
      }}
    >
      {message.attachmentUri ? (
        <Image
          contentFit="cover"
          source={{ uri: message.attachmentUri }}
          style={{ width: 160, height: 120, borderRadius: radius.input }}
        />
      ) : null}
      {message.content ? (
        <Text tone={isUser ? 'white' : 'ink'} variant="body">
          {message.content}
        </Text>
      ) : null}
    </View>
  );
}

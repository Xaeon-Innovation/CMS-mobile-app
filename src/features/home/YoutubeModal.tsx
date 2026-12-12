import { Linking, Modal, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useHomeCopy } from '@/features/home/copy';
import { YoutubePlayer } from '@/features/home/YoutubePlayer';
import { colors, spacing } from '@/theme/tokens';

export function YoutubeModal({
  videoId,
  url,
  visible,
  onClose,
}: {
  videoId: string | null;
  url: string;
  visible: boolean;
  onClose: () => void;
}) {
  const text = useHomeCopy();
  const insets = useSafeAreaInsets();

  const openOutside = () => {
    void Linking.openURL(url);
    onClose();
  };

  return (
    <Modal animationType="fade" onRequestClose={onClose} statusBarTranslucent transparent={false} visible={visible}>
      <View style={{ flex: 1, backgroundColor: colors.ink, paddingTop: insets.top + 12, paddingHorizontal: spacing.screen }}>
        <View className="flex-row" style={{ justifyContent: 'flex-end', marginBottom: 18 }}>
          <Button label={text.close} onPress={onClose} size="sm" variant="glass" />
        </View>
        <View style={{ flex: 1, justifyContent: 'center', gap: 16 }}>
          {videoId ? <YoutubePlayer onError={openOutside} videoId={videoId} /> : null}
          <Text tone="white" variant="label" style={{ textAlign: 'center' }}>
            {text.onYoutube}
          </Text>
          <Button label={text.openYoutube} onPress={openOutside} variant="white" />
        </View>
      </View>
    </Modal>
  );
}

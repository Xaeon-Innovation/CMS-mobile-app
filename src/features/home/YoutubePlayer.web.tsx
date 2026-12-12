import { createElement } from 'react';
import { View } from 'react-native';

export function YoutubePlayer({ videoId }: { videoId: string; onError?: () => void }) {
  return (
    <View style={{ width: '100%', height: 240, overflow: 'hidden', borderRadius: 16 }}>
      {createElement('iframe', {
        src: `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`,
        style: { width: '100%', height: '100%', border: '0' },
        allow: 'autoplay; encrypted-media; picture-in-picture',
        allowFullScreen: true,
        title: 'YouTube',
      })}
    </View>
  );
}

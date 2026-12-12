import type { ReactNode } from 'react';
import { useIsFocused } from 'expo-router';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Play, VolumeX } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { useHomeCopy } from '@/features/home/copy';
import { formatClock, youtubeId } from '@/features/home/format';
import type { HomeHero } from '@/features/home/types';
import { YoutubeModal } from '@/features/home/YoutubeModal';
import { colors, radius } from '@/theme/tokens';

export function HeroVideo({ hero }: { hero: HomeHero }) {
  const text = useHomeCopy();
  const focused = useIsFocused();
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [ready, setReady] = useState(false);
  const [youtubeOpen, setYoutubeOpen] = useState(false);
  const player = useVideoPlayer(hero.videoUrl, (instance) => {
    instance.muted = true;
    instance.loop = true;
    instance.timeUpdateEventInterval = 0.25;
    instance.play();
  });

  useEffect(() => {
    const tick = () => {
      setElapsed(player.currentTime);
      if (player.duration > 0) setDuration(player.duration);
    };
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [player]);

  useEffect(() => {
    const playing = focused && AppState.currentState === 'active';
    if (playing) player.play();
    else player.pause();
  }, [focused, player]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && focused) player.play();
      else player.pause();
    });
    return () => subscription.remove();
  }, [focused, player]);

  useEffect(() => {
    const subscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay') setReady(true);
    });
    if (player.status === 'readyToPlay') setReady(true);
    return () => subscription.remove();
  }, [player]);

  const progress = duration > 0 ? Math.min(1, elapsed / duration) : 0;
  const videoId = youtubeId(hero.youtubeUrl);

  return (
    <View style={{ height: 300, borderRadius: radius.sheet, overflow: 'hidden', backgroundColor: colors.deep }}>
      <VideoView
        contentFit="cover"
        nativeControls={false}
        player={player}
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
      />
      {ready ? null : (
        <Image
          contentFit="cover"
          source={{ uri: hero.posterUrl }}
          style={StyleSheet.absoluteFill}
          transition={200}
        />
      )}
      <LinearGradient
        colors={['transparent', 'rgba(25,40,30,0.78)']}
        locations={[0.28, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View
        className="flex-row items-center justify-between"
        style={{ position: 'absolute', top: 14, start: 14, end: 14, gap: 8 }}
      >
        <GlassPill icon={<VolumeX color={colors.white} size={14} strokeWidth={2} />} label={text.muted} />
        <GlassPill label={`${formatClock(elapsed)} / ${formatClock(duration)}`} />
      </View>
      <View style={{ position: 'absolute', start: 16, end: 16, bottom: 16, gap: 12 }}>
        <Text numberOfLines={3} tone="white" variant="display">
          {hero.headline}
        </Text>
        <View className="flex-row items-center" style={{ gap: 10, flexWrap: 'wrap' }}>
          <Button icon={Play} label={text.watch} onPress={() => setYoutubeOpen(true)} size="sm" variant="white" />
          <Text tone="white" variant="labelSm">
            {text.onYoutube}
          </Text>
        </View>
      </View>
      <View
        style={{
          position: 'absolute',
          start: 0,
          bottom: 0,
          height: 3,
          width: `${progress * 100}%`,
          backgroundColor: colors.white,
        }}
      />
      <YoutubeModal onClose={() => setYoutubeOpen(false)} url={hero.youtubeUrl} videoId={videoId} visible={youtubeOpen} />
    </View>
  );
}

function GlassPill({ label, icon }: { label: string; icon?: ReactNode }) {
  return (
    <View
      style={{
        minHeight: 28,
        paddingHorizontal: 10,
        borderRadius: radius.pill,
        backgroundColor: colors.glass,
        borderWidth: 1,
        borderColor: colors.glassLine,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      }}
    >
      {icon}
      <Text tone="white" variant="labelSm">
        {label}
      </Text>
    </View>
  );
}

import YoutubeIframe from 'react-native-youtube-iframe';

export function YoutubePlayer({ videoId, onError }: { videoId: string; onError: () => void }) {
  return <YoutubeIframe height={240} onError={onError} play videoId={videoId} />;
}

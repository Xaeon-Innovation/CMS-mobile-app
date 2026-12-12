import { Redirect } from 'expo-router';

/** Alias route — the AI Check tab lives at `/check`. */
export default function AiRedirect() {
  return <Redirect href="/check" />;
}

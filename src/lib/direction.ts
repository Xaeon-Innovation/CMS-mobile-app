import { I18nManager, type ViewStyle } from 'react-native';

export function mirrorStyle(): ViewStyle | undefined {
  if (!I18nManager.isRTL) return undefined;
  return { transform: [{ scaleX: -1 }] };
}

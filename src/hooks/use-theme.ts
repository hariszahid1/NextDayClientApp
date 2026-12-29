import { Colors } from '@/constants/theme';

/**
 * Components read colours through this hook, never from Colors directly.
 * Light only for now; dark mode later means returning a second palette here.
 */
export function useTheme() {
  return Colors;
}

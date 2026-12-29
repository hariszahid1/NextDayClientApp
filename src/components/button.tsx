import { ActivityIndicator, StyleSheet } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  title: string;
  onPress: () => void;
  /** primary: red, the main action of a screen. outline: a second, quieter action. */
  variant?: 'primary' | 'outline';
  disabled?: boolean;
  /** Shows a spinner and blocks taps while the app waits for the server. */
  loading?: boolean;
};

export function Button({ title, onPress, variant = 'primary', disabled = false, loading = false }: Props) {
  const theme = useTheme();
  const primary = variant === 'primary';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.button,
        primary ? { backgroundColor: theme.brand, borderColor: theme.brand } : { borderColor: theme.border },
        disabled && styles.disabled,
      ]}>
      {loading ? (
        <ActivityIndicator color={primary ? theme.onBrand : theme.text} />
      ) : (
        <ThemedText type="defaultBold" themeColor={primary ? 'onBrand' : 'text'}>
          {title}
        </ThemedText>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.pill,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
});

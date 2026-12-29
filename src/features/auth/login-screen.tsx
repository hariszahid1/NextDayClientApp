import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type loginTexts from '@/locales/en/auth.json';

import { checkLoginCode, COUNTRY_CODE, fetchCustomer, PHONE_DIGITS, sendLoginCode } from './auth-api';
import { useSession } from './use-session';

const CODE_DIGITS = 6;
const RESEND_SECONDS = 60;

// The server's error codes. Each one has its message in src/locales/<language>/auth.json.
type LoginError = keyof typeof loginTexts.errors;
const KNOWN_ERRORS: LoginError[] = [
  'OTP_EXPIRED',
  'OTP_MISMATCH',
  'NO_OTP_FOUND',
  'INVALID_OTP_FORMAT',
  'SEND_FAILED',
  'RESEND_FAILED',
  'INVALID_PHONE',
];
const errorFor = (code?: string): LoginError => KNOWN_ERRORS.find((known) => known === code) ?? 'UNKNOWN';

/** Digits only. An Arabic keyboard types ٠١٢٣ (or ۰۱۲۳): the server needs 0123. */
const onlyDigits = (text: string) =>
  text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, '');

/** Digits only, without the 0 or the country code people often type in front. */
const cleanPhone = (text: string) =>
  onlyDigits(text).replace(/^(00)?(966|92)/, '').replace(/^0+/, '').slice(0, PHONE_DIGITS);

/** Keeps a phone number in one piece, + in front, inside an Arabic sentence. */
const leftToRight = (text: string) => `\u2066${text}\u2069`;

/** Login in two steps, like the website: phone number, then the code from WhatsApp. */
export function LoginScreen() {
  const theme = useTheme();
  const { t } = useTranslation('auth');
  const { signIn } = useSession();

  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LoginError | null>(null);
  const [resendIn, setResendIn] = useState(0);
  // A code works once. If only the step after it failed, "Login" must not check it again.
  const codeAccepted = useRef(false);

  const fullPhone = `${COUNTRY_CODE}${phone}`;

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn(resendIn - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  // While busy the boxes ignore typing instead of being locked: locking one closes the keyboard.
  /** Shows the spinner while `action` runs, and a message if it fails. */
  const run = async (action: () => Promise<LoginError | undefined>) => {
    setBusy(true);
    setError(null);
    const problem = await action().catch((): LoginError => 'UNKNOWN');
    setBusy(false);
    if (problem) setError(problem);
  };

  const sendCode = (again: boolean) =>
    run(async () => {
      const answer = await sendLoginCode(fullPhone, { again });
      if (!answer.success) return errorFor(answer.code);
      codeAccepted.current = false;
      setCode('');
      setStep('code');
      setResendIn(RESEND_SECONDS);
    });

  const login = () =>
    run(async () => {
      if (!codeAccepted.current) {
        const answer = await checkLoginCode(fullPhone, code);
        if (!answer.success) return errorFor(answer.code);
        codeAccepted.current = true;
      }
      const customer = await fetchCustomer(fullPhone);
      if (!customer) return 'NO_ACCOUNT';
      signIn(customer);
      router.back(); // to the page the customer came from
    });

  const changeNumber = () => {
    setStep('phone');
    setError(null);
  };

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.content}>
      {/* The key makes each step appear with its own movement. */}
      {step === 'phone' ? (
        <Reveal key="phone" style={styles.step}>
          <ThemedText type="title">{t('title')}</ThemedText>
          <ThemedText themeColor="textSecondary">{t('intro')}</ThemedText>
          <View style={[styles.field, { backgroundColor: theme.surface, borderColor: error ? theme.error : theme.border }]}>
            <ThemedText type="defaultBold">{COUNTRY_CODE}</ThemedText>
            <TextInput
              value={phone}
              onChangeText={(text) => {
                if (busy) return;
                setPhone(cleanPhone(text));
                setError(null);
              }}
              autoFocus
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              placeholder={'5xxxxxxxxx'.slice(0, PHONE_DIGITS)}
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel={t('phoneLabel')}
              style={[styles.input, { color: theme.text }]}
            />
          </View>
          {error ? <ErrorBox message={t(`errors.${error}`)} /> : null}
          <Button
            title={t('sendCode')}
            onPress={() => sendCode(false)}
            loading={busy}
            disabled={phone.length < PHONE_DIGITS}
          />
        </Reveal>
      ) : (
        <Reveal key="code" style={styles.step}>
          <ThemedText type="title">{t('codeTitle')}</ThemedText>
          <ThemedText themeColor="textSecondary">{t('codeText', { phone: leftToRight(fullPhone) })}</ThemedText>
          <View style={[styles.field, { backgroundColor: theme.surface, borderColor: error ? theme.error : theme.border }]}>
            <TextInput
              value={code}
              onChangeText={(text) => {
                if (busy) return;
                setCode(onlyDigits(text).slice(0, CODE_DIGITS));
                setError(null);
              }}
              autoFocus
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              placeholder={'•'.repeat(CODE_DIGITS)}
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel={t('codeLabel')}
              style={[styles.input, styles.code, { color: theme.text }]}
            />
          </View>
          {error ? <ErrorBox message={t(`errors.${error}`)} /> : null}
          <Button title={t('login')} onPress={login} loading={busy} disabled={code.length < CODE_DIGITS} />
          <View style={styles.links}>
            <TextLink title={t('changeNumber')} onPress={changeNumber} disabled={busy} />
            {resendIn > 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                {t('resendIn', { seconds: resendIn })}
              </ThemedText>
            ) : (
              <TextLink title={t('resend')} onPress={() => sendCode(true)} disabled={busy} />
            )}
          </View>
        </Reveal>
      )}
    </ScrollView>
  );
}

function ErrorBox({ message }: { message: string }) {
  const theme = useTheme();
  return (
    <View accessibilityRole="alert" style={[styles.error, { backgroundColor: theme.errorSurface }]}>
      <ThemedText type="small" themeColor="error">
        {message}
      </ThemedText>
    </View>
  );
}

function TextLink({ title, onPress, disabled }: { title: string; onPress: () => void; disabled: boolean }) {
  return (
    <PressableScale accessibilityRole="button" hitSlop={Spacing.two} disabled={disabled} onPress={onPress}>
      <ThemedText type="smallBold" themeColor="brand">
        {title}
      </ThemedText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  content: { padding: Spacing.four },
  step: { gap: Spacing.three },
  field: {
    direction: 'ltr', // a phone number and a code run from left to right in Arabic too
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.md,
  },
  input: { flex: 1, minHeight: 56, fontSize: 18 },
  code: { textAlign: 'center', letterSpacing: 8, fontWeight: 600 },
  error: { padding: Spacing.three, borderRadius: Radius.sm },
  links: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.two },
});

import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { PressableScale } from '@/components/pressable-scale';
import { Reveal } from '@/components/reveal';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { checkLoginCode, COUNTRY_CODE, fetchCustomer, PHONE_DIGITS, sendLoginCode } from './auth-api';
import { useSession } from './use-session';

const CODE_DIGITS = 6;
const RESEND_SECONDS = 60;

// The same messages as the website's login.
const ERRORS: Record<string, string> = {
  OTP_EXPIRED: 'Your verification code has expired. Please request a new one.',
  OTP_MISMATCH: 'Incorrect code. Please check and try again.',
  NO_OTP_FOUND: 'No code found. Please send a new code.',
  INVALID_OTP_FORMAT: 'Code must be 6 digits. Please check and try again.',
  SEND_FAILED: 'Unable to send code. Please try again.',
  RESEND_FAILED: 'Unable to send code. Please try again.',
  INVALID_PHONE: 'Enter a valid phone number.',
  NO_ACCOUNT: 'No account found with this mobile number. Please register first.',
};
const UNKNOWN_ERROR = 'Something went wrong. Check your internet and try again.';
const messageFor = (code?: string) => (code && ERRORS[code]) || UNKNOWN_ERROR;

/** Digits only, without the 0 or the country code people often type in front. */
const cleanPhone = (text: string) =>
  text.replace(/\D/g, '').replace(/^(00)?(966|92)/, '').replace(/^0+/, '').slice(0, PHONE_DIGITS);

/** Login in two steps, like the website: phone number, then the code from WhatsApp. */
export function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useSession();

  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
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
  const run = async (action: () => Promise<string | undefined>) => {
    setBusy(true);
    setError('');
    const problem = await action().catch(() => UNKNOWN_ERROR);
    setBusy(false);
    if (problem) setError(problem);
  };

  const sendCode = (again: boolean) =>
    run(async () => {
      const answer = await sendLoginCode(fullPhone, { again });
      if (!answer.success) return messageFor(answer.code);
      codeAccepted.current = false;
      setCode('');
      setStep('code');
      setResendIn(RESEND_SECONDS);
    });

  const login = () =>
    run(async () => {
      if (!codeAccepted.current) {
        const answer = await checkLoginCode(fullPhone, code);
        if (!answer.success) return messageFor(answer.code);
        codeAccepted.current = true;
      }
      const customer = await fetchCustomer(fullPhone);
      if (!customer) return ERRORS.NO_ACCOUNT;
      signIn(customer);
      router.dismissTo('/');
    });

  const changeNumber = () => {
    setStep('phone');
    setError('');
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
          <ThemedText type="title">Welcome to NextDay</ThemedText>
          <ThemedText themeColor="textSecondary">
            Enter your phone number and we&apos;ll send you a code on WhatsApp.
          </ThemedText>
          <View style={[styles.field, { backgroundColor: theme.surface, borderColor: error ? theme.error : theme.border }]}>
            <ThemedText type="defaultBold">{COUNTRY_CODE}</ThemedText>
            <TextInput
              value={phone}
              onChangeText={(text) => {
                if (busy) return;
                setPhone(cleanPhone(text));
                setError('');
              }}
              autoFocus
              keyboardType="phone-pad"
              autoComplete="tel"
              textContentType="telephoneNumber"
              placeholder={'5xxxxxxxxx'.slice(0, PHONE_DIGITS)}
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel="Phone number"
              style={[styles.input, { color: theme.text }]}
            />
          </View>
          {error ? <ErrorBox message={error} /> : null}
          <Button
            title="Send WhatsApp Code"
            onPress={() => sendCode(false)}
            loading={busy}
            disabled={phone.length < PHONE_DIGITS}
          />
        </Reveal>
      ) : (
        <Reveal key="code" style={styles.step}>
          <ThemedText type="title">Enter your code</ThemedText>
          <ThemedText themeColor="textSecondary">
            We sent a {CODE_DIGITS}-digit code to {fullPhone} on WhatsApp.
          </ThemedText>
          <View style={[styles.field, { backgroundColor: theme.surface, borderColor: error ? theme.error : theme.border }]}>
            <TextInput
              value={code}
              onChangeText={(text) => {
                if (busy) return;
                setCode(text.replace(/\D/g, '').slice(0, CODE_DIGITS));
                setError('');
              }}
              autoFocus
              keyboardType="number-pad"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              placeholder={'•'.repeat(CODE_DIGITS)}
              placeholderTextColor={theme.textSecondary}
              accessibilityLabel="Verification code"
              style={[styles.input, styles.code, { color: theme.text }]}
            />
          </View>
          {error ? <ErrorBox message={error} /> : null}
          <Button title="Login" onPress={login} loading={busy} disabled={code.length < CODE_DIGITS} />
          <View style={styles.links}>
            <TextLink title="Change number" onPress={changeNumber} disabled={busy} />
            {resendIn > 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                Resend in {resendIn}s
              </ThemedText>
            ) : (
              <TextLink title="Resend code" onPress={() => sendCode(true)} disabled={busy} />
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

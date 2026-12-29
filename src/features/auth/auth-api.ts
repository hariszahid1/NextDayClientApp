import { request } from '@/lib/api';

/** Same as the website: +92 numbers on a developer's computer, +966 for customers. */
export const COUNTRY_CODE = __DEV__ ? '+92' : '+966';
export const PHONE_DIGITS = __DEV__ ? 10 : 9;

type CodeAnswer = { success: boolean; code?: string };

/** Sends the WhatsApp code. `phone` is the full number, e.g. +966512345678. */
export async function sendLoginCode(phone: string, { again = false } = {}): Promise<CodeAnswer> {
  const { body } = await request<CodeAnswer>(`/verification/${again ? 'resend-otp' : 'send-otp'}`, {
    method: 'POST',
    body: JSON.stringify({ phoneNumber: phone }),
  });
  return body;
}

/** Checks the WhatsApp code. A right one also starts the login session (the cookie). */
export async function checkLoginCode(phone: string, otp: string): Promise<CodeAnswer> {
  const { body } = await request<CodeAnswer>('/verification/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ phoneNumber: phone, otp, purpose: 'login' }),
  });
  return body;
}

export type Customer = { phone: string; name: string };

/** The account behind a verified number, or null when the number has no account. */
export async function fetchCustomer(phone: string): Promise<Customer | null> {
  const { status, body } = await request<{ success: boolean; data?: { recipientName?: string } }>(
    `/order-summary/verify-mobile/${phone}`,
    { headers: { 'X-ND-Login': 'otp' } },
  );
  if (status === 404) return null;
  if (!body.success) throw new Error(`Account lookup failed (${status})`);
  return { phone, name: body.data?.recipientName?.trim() ?? '' };
}

export async function logOut() {
  await request('/verification/logout', { method: 'POST' });
}

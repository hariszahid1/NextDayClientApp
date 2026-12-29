import { NativeModules } from 'react-native';

/**
 * Every call to the NextDay server (NextDayClientBackEnd) goes through `request` below.
 * Each feature keeps its own calls in its own folder, e.g. features/auth/auth-api.ts.
 *
 * While developing, the app talks to the backend on your own computer (port 8002): the same
 * computer that sends the app its code. A store build always talks to the live server.
 */
const devComputer = () => {
  const codeUrl: string | undefined = NativeModules.SourceCode?.getConstants?.().scriptURL;
  return codeUrl?.match(/^https?:\/\/([^:/]+)/)?.[1] ?? 'localhost';
};

const API_URL = __DEV__ ? `http://${devComputer()}:8002/api` : 'https://nextday.sa/api';

// The server may retry a WhatsApp message for up to 40 seconds before it answers.
const TIMEOUT_MS = 60_000;

type Answer<T> = { status: number; body: T };

export async function request<T>(path: string, options: RequestInit = {}): Promise<Answer<T>> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers },
      // The phone keeps the login cookie and sends it back by itself, like a browser.
      credentials: 'include',
      signal: abort.signal,
    });
    return { status: response.status, body: await response.json() };
  } finally {
    clearTimeout(timer);
  }
}

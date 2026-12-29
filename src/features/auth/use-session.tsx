import { createContext, use, useState, type ReactNode } from 'react';

import { logOut, type Customer } from './auth-api';

type Session = {
  /** The logged-in customer, or null. */
  customer: Customer | null;
  signIn: (customer: Customer) => void;
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

/** Wraps the whole app, so every screen knows who is logged in. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);

  const signOut = () => {
    setCustomer(null);
    // Logged out on this phone either way; the server only clears its cookie.
    logOut().catch(() => {});
  };

  return <SessionContext value={{ customer, signIn: setCustomer, signOut }}>{children}</SessionContext>;
}

export function useSession() {
  const session = use(SessionContext);
  if (!session) throw new Error('useSession must be used inside SessionProvider');
  return session;
}

/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { api } from '../../lib/apiClient';
import { DEV_AUTH_SECRET } from '../../lib/env';
import { captureError } from '../../lib/telemetry';
import { useUiStore } from '../../store/ui';
import type { User } from '../../types/api';

export type AuthStatus = 'loading' | 'authenticated' | 'guest';

export interface AuthContextValue {
  user: User | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  signInWithGoogle: (idToken: string) => Promise<User>;
  signInWithDemo: (displayName?: string) => Promise<User>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface SessionResponse {
  data: { user: User };
}

interface ProfileResponse {
  data: User;
}

const CONSENT_VERSION = '2026-11-28';

/** Consentimento é auxiliar: falha não invalida a sessão recém-criada. */
async function recordConsent(): Promise<void> {
  try {
    await api.patch(
      '/me/consent',
      { version: CONSENT_VERSION, accepted: true },
      { skipTelemetry: true },
    );
  } catch (error) {
    captureError(error, { source: 'consent', path: '/me/consent', version: CONSENT_VERSION });
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>('loading');
  const announce = useUiStore((state) => state.announce);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get<ProfileResponse>('/me');
      setUser(response.data);
      setStatus('authenticated');
    } catch {
      setUser(null);
      setStatus('guest');
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const signInWithGoogle = useCallback(
    async (idToken: string) => {
      const response = await api.post<SessionResponse>('/auth/google', { idToken });
      setUser(response.data.user);
      setStatus('authenticated');
      announce('Sessão iniciada com o Google.');
      await recordConsent();
      return response.data.user;
    },
    [announce],
  );

  const signInWithDemo = useCallback(
    async (displayName?: string) => {
      const response = await api.post<SessionResponse>(
        '/auth/dev',
        { displayName },
        { headers: { 'x-dev-auth-secret': DEV_AUTH_SECRET } },
      );
      setUser(response.data.user);
      setStatus('authenticated');
      announce('Sessão iniciada no modo demo.');
      await recordConsent();
      return response.data.user;
    },
    [announce],
  );

  const signOut = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      setUser(null);
      setStatus('guest');
      announce('Sessão encerrada.');
    }
  }, [announce]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(user),
      signInWithGoogle,
      signInWithDemo,
      signOut,
      refreshUser,
    }),
    [user, status, signInWithGoogle, signInWithDemo, signOut, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

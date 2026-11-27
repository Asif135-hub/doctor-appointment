import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import {
  api,
  parseDoctorMeResponse,
  parseDoctorSession,
  setMobileAccessToken,
  type DoctorSession,
} from '@/data/api';

export type { DoctorSession };

const STORAGE_KEY = 'carely.doctor.session.v1';

type AuthContextValue = {
  session: DoctorSession | null;
  ready: boolean;
  saveSession: (value: DoctorSession) => Promise<void>;
  clearSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function readSession(): Promise<DoctorSession | null> {
  const value = Platform.OS === 'web'
    ? (typeof window === 'undefined' ? null : window.localStorage.getItem(STORAGE_KEY))
    : await SecureStore.getItemAsync(STORAGE_KEY);
  if (!value) return null;
  try {
    const parsed: unknown = JSON.parse(value);
    return parseDoctorSession(parsed);
  } catch {
    return null;
  }
}

async function writeSession(value: DoctorSession | null) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      if (value) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      else window.localStorage.removeItem(STORAGE_KEY);
    }
    return;
  }
  if (value) await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(value));
  else await SecureStore.deleteItemAsync(STORAGE_KEY);
}

export function DoctorAuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<DoctorSession | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const saved = await readSession().catch(() => null);
      if (saved) {
        setMobileAccessToken(saved.accessToken);
        try {
          const response = await api('/api/mobile/auth/me', parseDoctorMeResponse);
          if (active) setSession({ ...saved, doctor: response.doctor });
        } catch {
          setMobileAccessToken(null);
          await writeSession(null).catch(() => undefined);
        }
      }
      if (active) setReady(true);
    })();
    return () => { active = false; };
  }, []);

  const saveSession = useCallback(async (value: DoctorSession) => {
    setMobileAccessToken(value.accessToken);
    setSession(value);
    await writeSession(value);
  }, []);

  const clearSession = useCallback(async () => {
    setMobileAccessToken(null);
    setSession(null);
    await writeSession(null);
  }, []);

  const value = useMemo(
    () => ({ session, ready, saveSession, clearSession }),
    [session, ready, saveSession, clearSession],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useDoctorAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useDoctorAuth must be used inside DoctorAuthProvider.');
  return value;
}

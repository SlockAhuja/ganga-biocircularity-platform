import type { UserProfile } from './api';

const host = typeof window !== 'undefined' ? window.location.hostname : '';
const isOfficialDomain = host === 'bioriver.io' || host.endsWith('.bioriver.io');

/**
 * Demo Mode is enabled ONLY by explicit build flag `VITE_DEMO_MODE=true`
 * (used strictly for the static GitHub Pages demonstration build) and NEVER
 * on the official bioriver.io production domain or inferred from API errors.
 */
export const IS_DEMO_MODE: boolean = import.meta.env.VITE_DEMO_MODE === 'true' && !isOfficialDomain;

export const DEMO_EMAIL = 'demo@bioriver.org';
export const DEMO_PASSWORD = 'BioRiverDemo#2026';
export const DEMO_SESSION_KEY = 'bioriver_demo_session';

export interface DemoSession {
  active: true;
  mode: 'demo';
  user: UserProfile;
  started_at: string;
}

const DEMO_USER: UserProfile = {
  id: 9001,
  email: DEMO_EMAIL,
  full_name: 'BioRiver Demonstration Viewer',
  organization: 'BioRiver Public Product Preview',
  role: 'viewer',
  is_active: true,
  created_at: '2026-01-01T00:00:00Z',
};

export function getDemoSession(): DemoSession | null {
  if (!IS_DEMO_MODE || typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSession;
    if (parsed?.active && parsed?.mode === 'demo' && parsed?.user?.email === DEMO_EMAIL) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function authenticateDemoUser(email: string, password: string): DemoSession {
  if (!IS_DEMO_MODE) {
    throw new Error('Demo authentication is disabled in this environment.');
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail !== DEMO_EMAIL || password !== DEMO_PASSWORD) {
    throw new Error('Invalid demonstration credentials. Use the demo credentials displayed on this page.');
  }
  const session: DemoSession = {
    active: true,
    mode: 'demo',
    user: DEMO_USER,
    started_at: new Date().toISOString(),
  };
  window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
  return session;
}

export function clearDemoSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(DEMO_SESSION_KEY);
}

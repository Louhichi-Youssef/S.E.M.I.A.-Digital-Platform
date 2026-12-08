import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface AuthUser { id: string; email: string; nom: string; role: string }
interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('semia-token');
    if (!token) { setLoading(false); return; }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then(async response => {
        if (!response.ok) throw new Error('Session invalide');
        const result = await response.json();
        setUser(result.data as AuthUser);
      })
      .catch(() => { localStorage.removeItem('semia-token'); setUser(null); })
      .finally(() => {
        clearTimeout(timeoutId);
        setLoading(false);
      });
  }, []);
  const value = useMemo<AuthContextValue>(() => ({ user, loading,
    async login(identifier, password) {
      let response: Response;
      try {
        response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ identifier, password }) });
      } catch {
        throw new Error('Serveur injoignable. Vérifiez votre connexion puis réessayez.');
      }
      let result: any = null;
      try { result = await response.json(); } catch { /* Empty or non-JSON response. */ }
      if (!response.ok) throw new Error(result?.message === 'Identifiants incorrects' ? 'Identifiants incorrects' : 'Connexion impossible. Réessayez plus tard.');
      if (!result?.data?.token || !result?.data?.user) throw new Error('Réponse invalide du serveur. Réessayez plus tard.');
      localStorage.setItem('semia-token', result.data.token);
      setUser(result.data.user as AuthUser);
      return result.data.user as AuthUser;
    },
    logout() { localStorage.removeItem('semia-token'); setUser(null); },
  }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

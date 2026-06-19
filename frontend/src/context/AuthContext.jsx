import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('synapse_token'));
  const [loading, setLoading] = useState(true);

  // Fetch the current user profile using the stored token
  const fetchUser = useCallback(async (accessToken) => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!res.ok) {
        // Token is invalid or expired — clear it
        localStorage.removeItem('synapse_token');
        setToken(null);
        setUser(null);
        return null;
      }

      const data = await res.json();
      setUser(data);
      return data;
    } catch (err) {
      console.error('Failed to fetch user:', err);
      localStorage.removeItem('synapse_token');
      setToken(null);
      setUser(null);
      return null;
    }
  }, []);

  // On mount: Listen for Supabase OAuth state changes and validate tokens
  useEffect(() => {
    // 1. Initial check: Do we have a token stored manually?
    if (token) {
      fetchUser(token).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

    // 2. The Magic Listener: Catch GitHub/Google OAuth logins!
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          if (session?.access_token) {
            const accessToken = session.access_token;
            // Sync Supabase's token with our custom local storage
            localStorage.setItem('synapse_token', accessToken);
            setToken(accessToken);
            // Fetch the full profile from our backend
            await fetchUser(accessToken);
          }
        } else if (event === 'SIGNED_OUT') {
          localStorage.removeItem('synapse_token');
          setToken(null);
          setUser(null);
        }
      }
    );

    // Cleanup listener on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Login ────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    const accessToken = data.session.access_token;
    localStorage.setItem('synapse_token', accessToken);
    setToken(accessToken);

    // Fetch full user profile (includes role, streaks, etc.)
    const userProfile = await fetchUser(accessToken);

    if (!userProfile) {
      throw new Error('Account data missing. It may have been deleted or corrupted.');
    }

    return data;
  };

  // ── Sign Up ──────────────────────────────────────────────────
  const signup = async (displayName, username, email, password, avatarUrl = null) => {
    const res = await fetch(`${API_BASE}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, full_name: displayName, username, avatar_url: avatarUrl }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Sign up failed');
    }

    // If auto-login is supported (session is returned)
    if (data.session && data.session.access_token) {
      const accessToken = data.session.access_token;
      localStorage.setItem('synapse_token', accessToken);
      setToken(accessToken);
      await fetchUser(accessToken);
    }

    return data;
  };

  // ── Logout ───────────────────────────────────────────────────
  const logout = async () => {
    try {
      // 1. Explicitly sign out from Supabase to clear their internal session
      await supabase.auth.signOut();

      // 2. Best-effort server-side sign out for our custom backend
      if (token) {
        await fetch(`${API_BASE}/api/auth/logout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      // 3. Always clear local state regardless of server response
      localStorage.removeItem('synapse_token');
      setToken(null);
      setUser(null);
    }
  };

  // ── Derived state ────────────────────────────────────────────
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        signup,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../lib/api';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('synapse_token'));
  const [loading, setLoading] = useState(true);

  // Fetch the current user profile using the stored token
  const fetchUser = useCallback(async (accessToken) => {
    try {
      const res = await apiFetch('/api/auth/me', {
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

  // On mount: if a token exists, validate it by fetching the user
  useEffect(() => {
    if (token) {
      fetchUser(token).finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Login ────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await apiFetch('/api/auth/login', {
      method: 'POST',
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
    const res = await apiFetch('/api/auth/signup', {
      method: 'POST',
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
      await supabase.auth.signOut();

      if (token) {
        await apiFetch('/api/auth/logout', {
          method: 'POST',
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

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('synapse_token');
    if (storedToken) {
      await fetchUser(storedToken);
    }
  }, [fetchUser]);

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
        refreshUser,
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

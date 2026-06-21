import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('synapse_token'));
  const [loading, setLoading] = useState(true);
  const loggingOutRef = useRef(false);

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

  // On mount: Listen for Supabase OAuth state changes and validate tokens
  useEffect(() => {
    let cancelled = false;
    let checksDone = 0;

    function checkFinished() {
      checksDone++;
      if (checksDone >= 2 && !cancelled) {
        setLoading(false);
      }
    }

    // 1. Check our stored token
    if (token) {
      fetchUser(token).finally(checkFinished);
    } else {
      checkFinished();
    }

    // 2. Check for existing Supabase session (OAuth return, SSO, etc.)
    supabase.auth
      .getSession()
      .then(({ data: { session: supabaseSession } }) => {
        if (cancelled) return;
        if (supabaseSession?.access_token) {
          const accessToken = supabaseSession.access_token;
          localStorage.setItem('synapse_token', accessToken);
          setToken(accessToken);
          return fetchUser(accessToken);
        }
      })
      .catch(() => {})
      .finally(checkFinished);

    // 3. The Magic Listener: Catch GitHub/Google OAuth logins!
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
          // Intentional logout — skip re-validation, state will be cleared by logout()'s finally
          if (loggingOutRef.current) return;

          // Supabase fires SIGNED_OUT on visibility change when refresh token expires,
          // but our backend token may still be valid. Re-validate before logging out.
          const stored = localStorage.getItem('synapse_token');
          if (stored) {
            try {
              const res = await apiFetch('/api/auth/me', {
                headers: { Authorization: `Bearer ${stored}` },
              });
              if (res.ok) return;
            } catch {}
          }
          localStorage.removeItem('synapse_token');
          setToken(null);
          setUser(null);
        }
      }
    );

    // Cleanup listener on unmount
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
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

    // Fetch user profile BEFORE setting token — so React batches
    // setUser (inside fetchUser) + setToken as one commit, and
    // isAuthenticated flips true in a single render.
    const userProfile = await fetchUser(accessToken);

    if (!userProfile) {
      localStorage.removeItem('synapse_token');
      throw new Error('Account data missing. It may have been deleted or corrupted.');
    }

    setToken(accessToken);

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

      // Fetch user profile before setting token (same batching logic as login)
      await fetchUser(accessToken);

      setToken(accessToken);
    }

    return data;
  };

  // ── Logout ───────────────────────────────────────────────────
  const logout = async () => {
    loggingOutRef.current = true;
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
      loggingOutRef.current = false;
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

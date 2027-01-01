import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase.js';
import {
  disableGoogleAutoSelect,
  isGoogleIdentityConfigured,
} from '../lib/googleIdentity.js';
import {
  formatAuthError,
  getAuthCallbackUrl,
  getResetPasswordUrl,
  getUserDisplayIdentity,
  savePendingRedirect,
} from '../utils/authHelpers.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);
  const [isRecovery, setIsRecovery] = useState(false);
  const [authError, setAuthError] = useState(null);

  const authEventReceivedRef = useRef(false);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return undefined;
    }

    let mounted = true;
    authEventReceivedRef.current = false;

    // Subscribe synchronously before resolving initial session; never perform
    // async database calls inside onAuthStateChange.
    const { data: subscriptionData } = supabase.auth.onAuthStateChange(
      (event, nextSession) => {
        if (!mounted) return;
        authEventReceivedRef.current = true;
        setSession(nextSession ?? null);
        if (event === 'PASSWORD_RECOVERY') {
          setIsRecovery(true);
        } else if (event === 'SIGNED_OUT') {
          setIsRecovery(false);
        }
        setIsLoading(false);
      }
    );

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          setAuthError(formatAuthError(error));
        }
        // Only apply initial session if a newer auth-state event hasn't already fired.
        if (!authEventReceivedRef.current) {
          setSession(data?.session ?? null);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        if (!mounted) return;
        setAuthError(formatAuthError(error));
        if (!authEventReceivedRef.current) {
          setSession(null);
          setIsLoading(false);
        }
      });

    return () => {
      mounted = false;
      subscriptionData?.subscription?.unsubscribe();
    };
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async (nextPath = '/') => {
    if (!supabase) {
      return {
        error: 'Supabase authentication is not configured yet. Please add your environment variables.',
      };
    }

    setAuthError(null);
    savePendingRedirect(nextPath);

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getAuthCallbackUrl(),
      },
    });

    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { error: message };
    }

    return { error: null };
  }, []);

  const signInWithGoogleIdToken = useCallback(async ({ idToken, nonce }) => {
    if (!supabase) {
      return {
        data: null,
        error: 'Supabase authentication is not configured yet. Please add your environment variables.',
      };
    }

    if (!idToken || !nonce) {
      const message = 'Google sign-in could not be verified. Please try again.';
      setAuthError(message);
      return { data: null, error: message };
    }

    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: idToken,
      nonce,
    });

    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { data: null, error: message };
    }

    setSession(data?.session ?? null);
    return { data, error: null };
  }, []);

  const signInWithPassword = useCallback(async ({ email, password }) => {
    if (!supabase) {
      return {
        error: 'Supabase authentication is not configured yet. Please add your environment variables.',
      };
    }

    setAuthError(null);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { data: null, error: message };
    }

    setSession(data?.session ?? null);
    return { data, error: null };
  }, []);

  const signUpWithPassword = useCallback(async ({ email, password, fullName }) => {
    if (!supabase) {
      return {
        data: null,
        needsEmailConfirmation: false,
        error: 'Supabase authentication is not configured yet. Please add your environment variables.',
      };
    }

    setAuthError(null);
    const trimmedName = String(fullName || '').trim();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        emailRedirectTo: getAuthCallbackUrl(),
        data: trimmedName ? { full_name: trimmedName } : undefined,
      },
    });

    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { data: null, needsEmailConfirmation: false, error: message };
    }

    const needsEmailConfirmation = Boolean(data?.user && !data?.session);
    if (data?.session) {
      setSession(data.session);
    }

    return { data, needsEmailConfirmation, error: null };
  }, []);

  const requestPasswordReset = useCallback(async (email) => {
    if (!supabase) {
      return {
        error: 'Supabase authentication is not configured yet. Please add your environment variables.',
      };
    }

    setAuthError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getResetPasswordUrl(),
    });

    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { error: message };
    }

    return { error: null };
  }, []);

  const updatePassword = useCallback(async (newPassword) => {
    if (!supabase) {
      return {
        error: 'Supabase authentication is not configured yet. Please add your environment variables.',
      };
    }

    setAuthError(null);
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { data: null, error: message };
    }

    setIsRecovery(false);
    return { data, error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      setSession(null);
      return { error: null };
    }

    setAuthError(null);
    const { error } = await supabase.auth.signOut();
    if (error) {
      const message = formatAuthError(error);
      setAuthError(message);
      return { error: message };
    }

    setSession(null);
    setIsRecovery(false);
    disableGoogleAutoSelect();
    return { error: null };
  }, []);

  const user = session?.user ?? null;
  const identity = useMemo(() => getUserDisplayIdentity(user), [user]);

  const value = useMemo(
    () => ({
      session,
      user,
      email: identity.email,
      displayName: identity.displayName,
      initials: identity.initials,
      isAuthenticated: Boolean(session?.user),
      isLoading,
      isRecovery,
      isConfigured: isSupabaseConfigured,
      isGoogleIdentityConfigured,
      authError,
      clearAuthError,
      signInWithGoogle,
      signInWithGoogleIdToken,
      signInWithPassword,
      signUpWithPassword,
      requestPasswordReset,
      updatePassword,
      signOut,
    }),
    [
      session,
      user,
      identity,
      isLoading,
      isRecovery,
      authError,
      clearAuthError,
      signInWithGoogle,
      signInWithGoogleIdToken,
      signInWithPassword,
      signUpWithPassword,
      requestPasswordReset,
      updatePassword,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}

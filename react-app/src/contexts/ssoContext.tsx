import React, { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SSOUser } from '@/interfaces/ISSOUser';
import { decodeJWT, normalizeUser } from '@/utilities/auth/jwt';
import { getLoginURL, getLogoutURL, LoginURLOptions } from '@/utilities/auth/urls';
import {
  clearRefreshExpiry,
  hasValidRefreshToken,
  readLoginRedirect,
  requestNewTokens,
  storeRefreshExpiry,
} from '@/utilities/auth/tokens';

// Refresh this long before the access token expires.
const REFRESH_BUFFER_SECONDS = 30;
const MIN_REFRESH_DELAY_MS = 5000;
const RETRY_DELAY_MS = 10000;

export interface SSOState {
  accessToken?: string;
  idToken?: string;
  user?: SSOUser;
  expiresAt?: number;
}

export interface SSOContextValue {
  state: SSOState;
  user?: SSOUser;
  isAuthenticated: boolean;
  isLoggingIn: boolean;
  login: (options?: LoginURLOptions) => void;
  logout: () => void;
  refreshTokens: () => Promise<boolean>;
  getAuthorizationHeaderValue: () => string;
  hasRoles: SSOUser['hasRoles'];
}

export const SSOContext = createContext<SSOContextValue | undefined>(undefined);

/**
 * Holds the SSO session. Tokens come from the API's /auth routes: after login the API sets an
 * HTTP-only refresh token cookie, which this provider exchanges for an access token that is kept in memory
 * and refreshed shortly before it expires.
 * Must be rendered inside a Router.
 */
export const SSOProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [state, setState] = useState<SSOState>({});
  const [isLoggingIn, setIsLoggingIn] = useState(true);
  const refreshTimer = useRef<ReturnType<typeof setTimeout>>();
  const initialized = useRef(false);
  const navigate = useNavigate();

  const endSession = useCallback(() => {
    clearTimeout(refreshTimer.current);
    clearRefreshExpiry();
    setState({});
  }, []);

  const refreshTokens = useCallback(async (): Promise<boolean> => {
    clearTimeout(refreshTimer.current);
    if (!hasValidRefreshToken()) {
      endSession();
      return false;
    }
    try {
      const tokens = await requestNewTokens();
      if (!tokens) {
        endSession();
        return false;
      }
      setState({
        accessToken: tokens.access_token,
        idToken: tokens.id_token,
        user: normalizeUser(decodeJWT(tokens.access_token)) ?? undefined,
        expiresAt: Date.now() + tokens.expires_in * 10,
      });
      refreshTimer.current = setTimeout(
        refreshTokens,
        Math.max((tokens.expires_in - REFRESH_BUFFER_SECONDS) * 1000, MIN_REFRESH_DELAY_MS),
      );
      return true;
    } catch (error) {
      console.error('Unable to refresh SSO tokens:', error);
      refreshTimer.current = setTimeout(refreshTokens, RETRY_DELAY_MS);
      return false;
    }
  }, [endSession]);

  // Restore a session on page load, or finish a login the API just redirected back from.
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const loginRedirect = readLoginRedirect(window.location.search);
    if (loginRedirect) storeRefreshExpiry(loginRedirect.refreshExpiresIn);

    refreshTokens()
      .then((success) => {
        if (loginRedirect && success) {
          navigate(loginRedirect.postLoginRedirectURL, { replace: true });
        }
      })
      .finally(() => setIsLoggingIn(false));
  }, [refreshTokens, navigate]);

  useEffect(() => () => clearTimeout(refreshTimer.current), []);

  const login = useCallback((options?: LoginURLOptions) => {
    window.location.assign(getLoginURL(options));
  }, []);

  const logout = useCallback(() => {
    const idToken = state.idToken;
    endSession();
    window.location.assign(getLogoutURL(idToken));
  }, [state.idToken, endSession]);

  const getAuthorizationHeaderValue = useCallback(
    () => (state.accessToken ? `Bearer ${state.accessToken}` : ''),
    [state.accessToken],
  );

  const hasRoles: SSOUser['hasRoles'] = useCallback(
    (roles, options) => state.user?.hasRoles(roles, options) ?? false,
    [state.user],
  );

  const value = useMemo(
    () => ({
      state,
      user: state.user,
      isAuthenticated: !!state.accessToken,
      isLoggingIn,
      login,
      logout,
      refreshTokens,
      getAuthorizationHeaderValue,
      hasRoles,
    }),
    [state, isLoggingIn, login, logout, refreshTokens, getAuthorizationHeaderValue, hasRoles],
  );

  return <SSOContext.Provider value={value}>{children}</SSOContext.Provider>;
};

export default SSOProvider;

import { getTokenURL } from '@/utilities/auth/urls';

export interface SSOTokens {
  access_token: string;
  id_token: string;
  expires_in: number;
}

const REFRESH_EXPIRY_KEY = 'pims_sso_refresh_expires_at';

/**
 * Records when the refresh token cookie expires. The cookie is HTTP-only, so this is
 * the only way the app can tell whether a session is worth restoring after a reload.
 * @param refreshExpiresIn Seconds until the refresh token expires.
 */
export const storeRefreshExpiry = (refreshExpiresIn: number) => {
  localStorage.setItem(REFRESH_EXPIRY_KEY, String(Date.now() + refreshExpiresIn * 1000));
};

export const clearRefreshExpiry = () => localStorage.removeItem(REFRESH_EXPIRY_KEY);

export const hasValidRefreshToken = (): boolean => {
  const expiresAt = Number(localStorage.getItem(REFRESH_EXPIRY_KEY));
  return expiresAt > Date.now();
};

/**
 * Exchanges the HTTP-only refresh token cookie for a new set of tokens.
 * @returns The new tokens, or null if the refresh token was rejected.
 * @throws If the request itself fails (e.g. network error).
 */
export const requestNewTokens = async (): Promise<SSOTokens | null> => {
  const response = await fetch(getTokenURL(), { method: 'POST', credentials: 'include' });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error(`Token refresh failed with status ${response.status}.`);
  return response.json();
};

/**
 * Reads the values the API appends to the frontend URL after a successful login callback.
 * `post_login_redirect_url` is parsed from the raw query string because the API does not encode it.
 * @returns The refresh expiry and a safe in-app redirect path, or null if this is not a login return.
 */
export const readLoginRedirect = (
  search: string,
): { refreshExpiresIn: number; postLoginRedirectURL: string } | null => {
  const refreshExpiresIn = Number(new URLSearchParams(search).get('refresh_expires_in'));
  if (!refreshExpiresIn) return null;

  let target = search.match(/post_login_redirect_url=(.*)$/)?.[1] ?? '';
  try {
    target = decodeURIComponent(target);
  } catch {
    target = '';
  }
  // Only in-app paths are allowed to avoid open redirects.
  const isSafePath = target.startsWith('/') && !target.startsWith('//');
  return { refreshExpiresIn, postLoginRedirectURL: isSafePath ? target : '/' };
};

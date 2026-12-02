import { getConfig } from '@/constants/config';

/**
 * @interface
 * @description Used within getLoginURL to provide optional information on 
 *   - idpHint: bypasses login screen and loads the B.C. Gov keycloak SSO page
 *   - postLoginRedirectURL: where to redirect the flow after the login process is completed
 */
export interface LoginURLOptions {
  idpHint?: string;
  postLoginRedirectURL?: string;
}

/**
 * Builds the API URL that starts the SSO login flow.
 * The API redirects to SSO, then back to `/api/auth/login/callback`.
 * @param options.idpHint Identity provider hint passed to SSO (e.g. 'idir').
 * @param options.postLoginRedirectURL App path to return to after login.
 */
export const getLoginURL = (options?: LoginURLOptions): string => {
  const params = new URLSearchParams();
  if (options?.idpHint) params.set('idp', options.idpHint);
  if (options?.postLoginRedirectURL) {
    params.set('post_login_redirect_url', options.postLoginRedirectURL);
  }
  const query = params.toString();
  return `${getConfig().AUTH_HOST}/login${query ? `?${query}` : ''}`;
};

/**
 * Builds the API URL that clears the session and redirects through the SSO logout.
 * @param idToken The id token of the current session, required by SSO to end its session.
 */
export const getLogoutURL = (idToken?: string): string => {
  const query = idToken ? `?id_token=${encodeURIComponent(idToken)}` : '';
  return `${getConfig().AUTH_HOST}/logout${query}`;
};

/**
 * Builds the API URL used to exchange the refresh token cookie for new tokens.
 */
export const getTokenURL = (): string => `${getConfig().AUTH_HOST}/token`;

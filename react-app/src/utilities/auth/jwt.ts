import { SSOUser } from '@/interfaces/ISSOUser';

// Token claims holding the provider-specific GUID and username.
const PROVIDER_CLAIMS: Record<string, { guid: string; username: string }> = {
  idir: { guid: 'idir_user_guid', username: 'idir_username' },
  azureidir: { guid: 'idir_user_guid', username: 'idir_username' },
  bceidbasic: { guid: 'bceid_user_guid', username: 'bceid_username' },
  bceidbusiness: { guid: 'bceid_user_guid', username: 'bceid_username' },
  bceidboth: { guid: 'bceid_user_guid', username: 'bceid_username' },
  github: { guid: 'github_id', username: 'github_username' },
};

/**
 * Decodes the payload of a JWT. The signature is NOT verified; the API validates tokens.
 * @param jwt The encoded JWT.
 * @returns The token payload, or null if the token is malformed.
 */
export const decodeJWT = (jwt?: string): Record<string, any> | null => {
  if (!jwt) return null;
  try {
    const base64 = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      Array.from(
        atob(base64),
        (char) => '%' + char.charCodeAt(0).toString(16).padStart(2, '0'),
      ).join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
};

/**
 * Converts decoded access token claims into the user const (SSOUser) used across the app.
 * @param payload Decoded access token payload.
 * @returns The normalized user, or null if there is no payload.
 */
export const normalizeUser = (payload: Record<string, any> | null): SSOUser | null => {
  if (!payload) return null;
  const claims = PROVIDER_CLAIMS[String(payload.identity_provider ?? '').toLowerCase()];
  const client_roles: string[] = Array.isArray(payload.client_roles) ? payload.client_roles : [];

  return {
    preferred_username: payload.preferred_username,
    guid: claims ? payload[claims.guid] : undefined,
    username: claims ? payload[claims.username] : undefined,
    display_name: payload.display_name ?? payload.name,
    first_name: payload.given_name,
    last_name: payload.family_name,
    email: payload.email,
    identity_provider: payload.identity_provider,
    client_roles,
    hasRoles: (roles, options) => {
      if (!roles?.length) return false;
      return options?.requireAllRoles
        ? roles.every((role) => client_roles.includes(role))
        : roles.some((role) => client_roles.includes(role));
    },
    originalData: payload,
  };
};

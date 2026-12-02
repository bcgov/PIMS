/**
 * @interface
 * @description Provides context across the application for the current user and their SSO details.
 * Data from SSO is decoded and normalized into this format in utilities/auth/jwt.ts normalizeUser.
 */
export interface SSOUser {
  preferred_username: string;
  guid?: string;
  username?: string;
  display_name?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  identity_provider?: string;
  client_roles: string[];
  hasRoles: (roles: string[], options?: { requireAllRoles?: boolean }) => boolean;
  originalData?: Record<string, unknown>;
}

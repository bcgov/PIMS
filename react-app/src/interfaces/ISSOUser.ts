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

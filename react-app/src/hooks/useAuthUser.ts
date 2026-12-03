import { useCallback } from 'react';
import useSSO from '@/hooks/useSSO';

export interface IUseAuthOptions {
  requireAllRoles?: boolean;
}

/**
 * Role checks for the authenticated SSO user.
 * Roles come from the user's `client_roles`, as normalized from the access token.
 * Must be used within an SSOProvider.
 * @returns Object containing `hasRoles`, (false when the user is missing or no roles are given)
 */
const useAuthUser = () => {
  const { user } = useSSO();
  const clientRoles = user?.client_roles;

  /**
   * Checks the user's client roles against the given roles.
   * @param roles The roles to check for.
   * @param options If `requireAllRoles` is true, every role is required.
   *   Otherwise any one role matches.
   * @returns True if the user satisfies the role requirement, otherwise false.
   */
  const hasRoles = useCallback(
    (roles: string[], options?: IUseAuthOptions): boolean => {
      if (!clientRoles || !roles?.length) return false;
      return options?.requireAllRoles
        ? roles.every((role) => clientRoles.includes(role))
        : roles.some((role) => clientRoles.includes(role));
    },
    [clientRoles],
  );

  return { hasRoles };
};

export default useAuthUser;

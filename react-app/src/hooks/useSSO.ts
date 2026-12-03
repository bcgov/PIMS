import { useContext } from 'react';
import { SSOContext } from '@/contexts/ssoContext';

/**
 * Access the SSO session: authenticated user, token, and login/logout. 
 * For role checks use useAuthUser.
 * Must be used within an SSOProvider.
 */
const useSSO = () => {
  const context = useContext(SSOContext);
  if (!context) throw new Error('useSSO must be used within an SSOProvider.');
  return context;
};

export default useSSO;

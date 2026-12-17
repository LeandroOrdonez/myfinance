import React from 'react';
import { PinUnlock } from './PinUnlock';
import { SplashScreen } from './SplashScreen';
import { useAuth } from '../../contexts/AuthContext';

interface AuthWrapperProps {
  children: React.ReactNode;
}

export const AuthWrapper: React.FC<AuthWrapperProps> = ({ children }) => {
  const { isAuthenticated, login, userName, setUserName } = useAuth();

  if (!userName) {
    return <SplashScreen onComplete={setUserName} />;
  }

  if (!isAuthenticated) {
    return <PinUnlock onUnlock={login} />;
  }

  return <>{children}</>;
};

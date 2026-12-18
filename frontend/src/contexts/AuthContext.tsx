import React, { createContext, useContext, useState } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  userName: string | null;
  login: () => void;
  logout: () => void;
  setUserName: (name: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => localStorage.getItem('myfinance_auth') === 'true');
  const [userName, setUserName] = useState(() => localStorage.getItem('myfinance_user_name'));

  const login = () => {
    setIsAuthenticated(true);
    localStorage.setItem('myfinance_auth', JSON.stringify(true));
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('myfinance_auth');
  };

  const handleSetUserName = (name: string) => {
    setUserName(name);
    localStorage.setItem('myfinance_user_name', name);
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      userName, 
      login, 
      logout,
      setUserName: handleSetUserName
    }}>
      {children}
    </AuthContext.Provider>
  );
};

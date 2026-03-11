import React, { createContext, useState, useCallback } from 'react';

interface AuthContextType {
  token: string | null;
  email: string | null;
  username: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (token: string, email: string, username?: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback((token: string, email: string, username: string = email) => {
    setToken(token);
    setEmail(email);
    setUsername(username);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setEmail(null);
    setUsername(null);
  }, []);

  const isLoggedIn = token !== null;

  return (
    <AuthContext.Provider value={{ token, email, username, isLoading, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

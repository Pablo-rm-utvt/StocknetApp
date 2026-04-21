import React, { createContext, useState, useCallback } from 'react';

interface AuthContextType {
  token: string | null;
  email: string | null;
  id_usuario: number | null;
  type_usuario: 'admin' | 'empleado' | null;
  username: string | null;
  num_telefono: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (token: string, email: string, username?: string, type_usuario?: 'admin' | 'empleado', num_telefono?: string, id_usuario?: number) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [id_usuario, setIdUsuario] = useState<number | null>(null);
  const [type_usuario, setType_usuario] = useState<'admin' | 'empleado' | null>(null);
  const [num_telefono, setNum_telefono] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback((token: string, email: string, username: string = email, type_usuario: 'admin' | 'empleado' | null = null, num_telefono: string = '', id_usuario: number = 1) => {
    setToken(token);
    setEmail(email);
    setUsername(username);
    setType_usuario(type_usuario);
    setNum_telefono(num_telefono || null);
    setIdUsuario(id_usuario);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setEmail(null);
    setUsername(null);
    setType_usuario(null);
    setNum_telefono(null);
    setIdUsuario(null);
  }, []);

  const isLoggedIn = token !== null;

  return (
    <AuthContext.Provider value={{ token, email, username, id_usuario, type_usuario, num_telefono, isLoading, isLoggedIn, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

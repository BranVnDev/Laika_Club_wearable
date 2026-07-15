import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import authService, { UserProfile } from '../services/auth.service';

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const session = await authService.getSavedSession();
      if (session) {
        setToken(session.token);
        setUser(session.user);
      }
      setIsLoading(false);
    })();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    const result = await authService.login(email, password);
    if (result) {
      setToken(result.access_token);
      setUser(result.user);
      await AsyncStorage.setItem('@laika_auth_token', result.access_token);
      await AsyncStorage.setItem('@laika_auth_user', JSON.stringify(result.user));
      return true;
    }
    return false;
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['@laika_auth_token', '@laika_auth_user']);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, isLoggedIn: token !== null, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

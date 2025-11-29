import React, { createContext, useContext, useState, useEffect } from 'react';
import { Voter } from '../types/voting';
import { storageService } from '../services/storage';

interface AuthContextType {
  currentUser: Voter | null;
  login: (voter: Voter) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Voter | null>(null);

  useEffect(() => {
    const user = storageService.getCurrentUser();
    setCurrentUser(user);
  }, []);

  const login = (voter: Voter) => {
    setCurrentUser(voter);
    storageService.setCurrentUser(voter);
  };

  const logout = () => {
    setCurrentUser(null);
    storageService.setCurrentUser(null);
  };

  const value = {
    currentUser,
    login,
    logout,
    isAuthenticated: !!currentUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
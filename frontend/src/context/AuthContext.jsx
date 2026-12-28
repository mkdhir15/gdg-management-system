import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const loadSession = async () => {
      try {
        const user = await authService.fetchCurrentUser();
        if (active) {
          setCurrentUser(user);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    loadSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async ({ email, password }) => {
    setIsLoading(true);
    try {
      const res = await authService.login({ email, password });
      if (res.success && res.user) {
        setCurrentUser(res.user);
      }
      return res;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfileImage = async (imageUrl) => {
    try {
      const updated = await authService.updateProfileImage(imageUrl);
      if (updated) {
        setCurrentUser(updated);
      }
      return updated;
    } catch {
      return null;
    }
  };

  const refreshUser = async () => {
    const user = await authService.fetchCurrentUser();
    setCurrentUser(user);
    return user;
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role: currentUser?.role || null,
        currentRole: (currentUser?.role || '').toLowerCase(),
        loading,
        isLoading,
        login,
        logout,
        updateProfileImage,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

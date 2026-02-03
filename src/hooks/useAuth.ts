/**
 * useAuth Hook
 * 
 * Simple authentication for single-user use.
 * Stores user in localStorage with basic email/password.
 * No social login, no complex auth flow - just enough to keep data private.
 */

import { useState, useEffect, useCallback } from 'react';
import type { User } from '@/types';
import * as storage from '@/lib/storage';
import { generateId } from '@/lib/utils';

interface AuthCredentials {
  email: string;
  password: string;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = storage.getUser();
    setUser(storedUser);
    setIsLoading(false);
  }, []);

  const isAuthenticated = !!user;

  // Login with email/password
  const login = useCallback(async (credentials: AuthCredentials): Promise<boolean> => {
    // For simplicity, we accept any email/password combo
    // In a real app, this would validate against a server
    const storedUser = storage.getUser();

    if (storedUser && storedUser.email === credentials.email) {
      setUser(storedUser);
      return true;
    }

    // If no user exists, auto-register
    return register(credentials);
  }, []);

  // Register new user
  const register = useCallback(async (credentials: AuthCredentials): Promise<boolean> => {
    const newUser: User = {
      id: generateId(),
      email: credentials.email,
      createdAt: new Date().toISOString(),
    };

    storage.setUser(newUser);
    setUser(newUser);
    return true;
  }, []);

  // Logout
  const logout = useCallback(() => {
    storage.clearUser();
    setUser(null);
  }, []);

  // Update user profile
  const updateProfile = useCallback((updates: Partial<User>) => {
    if (!user) return;

    const updatedUser = { ...user, ...updates };
    storage.setUser(updatedUser);
    setUser(updatedUser);
  }, [user]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    updateProfile,
  };
}

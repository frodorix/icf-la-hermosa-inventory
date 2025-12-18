'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiClient } from '@/lib/api/client';
import { AuthUser, LoginCredentials, AuthContextType } from '@/types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Authentication Context Provider
 * Manages user authentication state across the application
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = apiClient.getToken();
      
      if (token) {
        try {
          // Verify token is still valid by fetching user info
          const response = await apiClient.get<AuthUser>('/auth/me');
          
          if (response.success && response.data) {
            setUser({ ...response.data, token });
          } else {
            // Token is invalid, clear it
            apiClient.setToken(null);
          }
        } catch (error) {
          console.error('Auth check error:', error);
          apiClient.setToken(null);
        }
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  /**
   * Login user with credentials
   */
  const login = async (credentials: LoginCredentials): Promise<void> => {
    setIsLoading(true);
    
    try {
      const response = await apiClient.post<{ user: AuthUser; token: string }>(
        '/auth/login',
        credentials
      );

      if (response.success && response.data) {
        const { user: userData, token } = response.data;
        const authUser: AuthUser = { ...userData, token };
        
        apiClient.setToken(token);
        setUser(authUser);
      } else {
        throw new Error(response.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Logout user
   */
  const logout = (): void => {
    apiClient.setToken(null);
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isLoading,
    isAuthenticated: !!user
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use authentication context
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

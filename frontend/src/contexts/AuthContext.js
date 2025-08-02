import React, { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/auth';
import socketService from '../services/socket';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const checkAuth = async () => {
      try {
        if (authService.isAuthenticated()) {
          const response = await authService.verify();
          if (response.success) {
            setUser(response.user);
            socketService.connect();
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        authService.logout();
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    const response = await authService.login(username, password);
    if (response.success) {
      setUser(response.user);
      socketService.connect();
    }
    return response;
  };
/*
  const logout = async () => {
    await authService.logout();
    socketService.disconnect();
    setUser(null);
  };
*/
  const logout = async () => {
    try {
      // Call logout API to remove from active users
      await authService.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Always clear local data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      socketService.disconnect();
      setUser(null);
    }
  };
  const value = {
    user,
    login,
    logout,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
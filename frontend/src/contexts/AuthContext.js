import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load user from localStorage on mount
    try {
      const stored = localStorage.getItem('pulse_user');
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Error loading user:', e);
    }
    setLoading(false);
  }, []);

  const signIn = (userData) => {
    const user = {
      id: userData.id || `user_${Date.now()}`,
      email: userData.email || '',
      name: userData.name || userData.email?.split('@')[0] || 'User',
      isGuest: false,
      avatar: userData.avatar || null,
    };
    setUser(user);
    localStorage.setItem('pulse_user', JSON.stringify(user));
    return user;
  };

  const signInAsGuest = () => {
    const guest = {
      id: `guest_${Date.now()}`,
      name: 'Guest',
      email: '',
      isGuest: true,
      avatar: null,
    };
    setUser(guest);
    // Don't persist guest to localStorage
    return guest;
  };

  const signOut = () => {
    setUser(null);
    localStorage.removeItem('pulse_user');
  };

  const value = {
    user,
    loading,
    signIn,
    signInAsGuest,
    signOut,
    isAuthenticated: !!user,
    isGuest: user?.isGuest ?? false,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export default AuthContext;

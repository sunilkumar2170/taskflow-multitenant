import React, { createContext, useContext, useState, useCallback } from 'react';

const AuthContext = createContext(null);
const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Safely parse JSON from localStorage
const safeParse = (key) => {
  try {
    const val = localStorage.getItem(key);
    if (!val || val === 'undefined' || val === 'null') return null;
    return JSON.parse(val);
  } catch {
    localStorage.removeItem(key);
    return null;
  }
};

// Save all auth data to localStorage
const saveAuth = (token, user) => {
  localStorage.setItem('tf_token', token);
  localStorage.setItem('tf_user', JSON.stringify(user));
  // org is inside user object from backend
  localStorage.setItem('tf_org', JSON.stringify(user.organization || null));
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => safeParse('tf_user'));
  const [organization, setOrganization] = useState(() => safeParse('tf_org'));

  const login = useCallback(async (email, password) => {
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Login failed');

    const { token, user: u } = data.data;
    saveAuth(token, u);
    setUser(u);
    setOrganization(u.organization || null);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const res = await fetch(`${BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Registration failed');

    const { token, user: u } = data.data;
    saveAuth(token, u);
    setUser(u);
    setOrganization(u.organization || null);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('tf_token');
    localStorage.removeItem('tf_user');
    localStorage.removeItem('tf_org');
    setUser(null);
    setOrganization(null);
    window.location.href = '/login';
  }, []);

  // Called after Google OAuth redirect
  const loginWithToken = useCallback((token, userData) => {
    saveAuth(token, userData);
    setUser(userData);
    setOrganization(userData.organization || null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      organization,
      login,
      register,
      logout,
      loginWithToken,
      isAdmin: user?.role === 'admin',
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

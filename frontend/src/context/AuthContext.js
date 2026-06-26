import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('skillswap_user');
    const token = localStorage.getItem('skillswap_token');
    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setUser(data);
    localStorage.setItem('skillswap_user', JSON.stringify(data));
    localStorage.setItem('skillswap_token', data.token);
    api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    return data;
  };

  const register = async (name, email, password, college) => {
    const { data } = await api.post('/auth/register', { name, email, password, college });
    setUser(data);
    localStorage.setItem('skillswap_user', JSON.stringify(data));
    localStorage.setItem('skillswap_token', data.token);
    api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    return data;
  };
const forgotPassword = async (email) => {
  const { data } = await api.post("/auth/forgot-password", { email });
  return data;
};

const verifyOTP = async (email, otp) => {
  const { data } = await api.post("/auth/verify-otp", {
    email,
    otp,
  });
  return data;
};

const resetPassword = async (email, otp, password) => {
  const { data } = await api.post("/auth/reset-password", {
    email,
    otp,
    password,
  });
  return data;
};
  const logout = () => {
    setUser(null);
    localStorage.removeItem('skillswap_user');
    localStorage.removeItem('skillswap_token');
    delete api.defaults.headers.common['Authorization'];
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('skillswap_user', JSON.stringify(newUser));
  };

 return (
  <AuthContext.Provider
    value={{
      user,
      loading,
      login,
      register,
      logout,
      updateUser,
      forgotPassword,
      verifyOTP,
      resetPassword,
    }}
  >
    {children}
  </AuthContext.Provider>
);
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

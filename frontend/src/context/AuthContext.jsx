import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize Axios and check localStorage
  useEffect(() => {
    const initializeAuth = async () => {
      const storedUser = localStorage.getItem('carbonwise_user');
      const token = localStorage.getItem('carbonwise_token');

      if (storedUser && token) {
        try {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await axios.get(`${API_URL}/auth/profile`);
          setUser({ ...res.data, token });
        } catch (err) {
          console.error("Session expired or invalid token:", err);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password });
      const { token, ...userData } = res.data;

      localStorage.setItem('carbonwise_user', JSON.stringify(userData));
      localStorage.setItem('carbonwise_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser({ ...userData, token });
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
      setLoading(false);
      return false;
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post(`${API_URL}/auth/register`, { name, email, password });
      const { token, ...userData } = res.data;

      localStorage.setItem('carbonwise_user', JSON.stringify(userData));
      localStorage.setItem('carbonwise_token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser({ ...userData, token });
      setLoading(false);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('carbonwise_user');
    localStorage.removeItem('carbonwise_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setError(null);
  };

  const updateGoal = async (carbonGoal) => {
    try {
      const res = await axios.put(`${API_URL}/auth/goal`, { carbonGoal });
      const updatedUser = { ...user, carbonGoal: res.data.carbonGoal };
      setUser(updatedUser);
      localStorage.setItem('carbonwise_user', JSON.stringify(updatedUser));
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update carbon goal.');
      return false;
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`${API_URL}/auth/profile`);
      const updatedUser = { ...user, ...res.data };
      setUser(updatedUser);
      localStorage.setItem('carbonwise_user', JSON.stringify(updatedUser));
    } catch (err) {
      console.error("Failed to refresh user profile:", err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateGoal,
        refreshProfile,
        setError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export { API_URL };

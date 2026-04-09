import React, { useState, useEffect, useCallback } from "react";
import { authAPI, userAPI } from "../services/api";
import { useNavigate } from 'react-router-dom'
import { AuthContext } from "./AuthContext";
import { jwtDecode } from "jwt-decode";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setIsInitializing(false);
        return;
      }

      try {  
        const decoded = jwtDecode(token);
        const res = await userAPI.getProfile(decoded.id);
        setUser(res.data);
        setIsAuthenticated(true);
      } catch {
        localStorage.clear();
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsInitializing(false);
      }
    };

    initAuth();
  }, []);

  const login = useCallback(async (email, password) => {
    try {
      const res = await authAPI.login({ email, password });
      const { user, token } = res.data;

      localStorage.setItem("accessToken", token);

      setUser(user);
      setIsAuthenticated(true);

      if(user.role === "user") navigate('/user/dashboard');
      if(user.role === "admin") navigate('/admin/dashboard');

      return { success: true, user };
    } catch (err) {
      return {
        success: false,
        error: err.response?.data?.message || "Login failed",
      };
    }
  }, []);


  const logout = useCallback(() => {
    localStorage.clear();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

  const value = {
    user,
    setUser,
    isAuthenticated,
    isInitializing,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
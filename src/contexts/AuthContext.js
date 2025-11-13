"use client";
import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import apiService from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = apiService.getToken();
    if (token) {
      try {
        const tokenData = JSON.parse(atob(token.split(".")[1]));
        setUser({
          username: tokenData.sub,
          role: tokenData.role,
          token: token,
        });
      } catch (error) {
        // Invalid token, remove it
        apiService.removeToken();
      }
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      const response = await apiService.login(credentials);

      const tokenData = JSON.parse(atob(response.token.split(".")[1]));
      const userData = {
        username: response.username || tokenData.sub,
        role: response.role || tokenData.role,
        token: response.token,
      };

      setUser(userData);
      return userData;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await apiService.register(userData);

      // Auto-login after registration if token is returned
      if (response.token) {
        const tokenData = JSON.parse(atob(response.token.split(".")[1]));
        const user = {
          username: response.username || tokenData.sub,
          role: response.role || tokenData.role,
          token: response.token,
        };
        setUser(user);
      }

      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    apiService.logout();
    setUser(null);
    router.push("/login");
  };

  const isAuthenticated = () => {
    return !!user && !!user.token;
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

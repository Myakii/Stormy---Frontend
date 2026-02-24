import { useEffect } from "react";
import { useAuthStore } from "../stores/authStore";

export const useAuth = () => {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    verifyAuth,
    setUser,
    clearError,
  } = useAuthStore();

  useEffect(() => {
    // Vérifier l'authentification au chargement du hook
    if (token && !isAuthenticated && !user) {
      verifyAuth();
    }
  }, [token, isAuthenticated, user, verifyAuth]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    verifyAuth,
    setUser,
    clearError,
  };
};

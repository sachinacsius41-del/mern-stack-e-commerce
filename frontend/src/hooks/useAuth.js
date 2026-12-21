
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  registerUser,
  logoutUser,
  fetchCurrentUser,
  clearAuthError,
  clearCredentials,
} from '../store/slices/authSlice';

function useAuth() {
  const dispatch = useDispatch();

  const {
    user,
    isAuthenticated,
    loading,
    initialized,
    error,
  } = useSelector((state) => state.auth);

  const login = useCallback(
    (credentials) => dispatch(loginUser(credentials)).unwrap(),
    [dispatch],
  );

  const register = useCallback(
    (userData) => dispatch(registerUser(userData)).unwrap(),
    [dispatch],
  );

  const logout = useCallback(
    () => dispatch(logoutUser()).unwrap(),
    [dispatch],
  );

  const getCurrentUser = useCallback(
    () => dispatch(fetchCurrentUser()).unwrap(),
    [dispatch],
  );

  const clearError = useCallback(
    () => dispatch(clearAuthError()),
    [dispatch],
  );

  const resetAuth = useCallback(
    () => dispatch(clearCredentials()),
    [dispatch],
  );

  return {
    user,
    isAuthenticated,
    isAdmin: user?.role === 'admin',
    loading,
    initialized,
    error,
    login,
    register,
    logout,
    getCurrentUser,
    clearError,
    resetAuth,
  };
}

export default useAuth;

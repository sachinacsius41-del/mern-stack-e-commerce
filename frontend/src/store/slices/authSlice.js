
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import authService from '../../services/authService';

const getError = (error) =>
  error.response?.data?.message ||
  error.message ||
  'Something went wrong.';

// Customer registration
export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      return await authService.register(userData);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// Customer email/password login
export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.login(credentials);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// Customer Google login
export const googleLoginUser = createAsyncThunk(
  'auth/googleLogin',
  async (idToken, { rejectWithValue }) => {
    try {
      return await authService.googleLogin(idToken);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// Admin Google login
export const adminGoogleLoginUser = createAsyncThunk(
  'auth/adminGoogleLogin',
  async (idToken, { rejectWithValue }) => {
    try {
      return await authService.adminGoogleLogin(idToken);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// Fetch current user
export const fetchCurrentUser = createAsyncThunk(
  'auth/getMe',
  async (_, { rejectWithValue }) => {
    try {
      return await authService.getMe();
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

// Logout
export const logoutUser = createAsyncThunk(
  'auth/logout',
  async () => {
    try {
      await authService.logout();
    } catch {
      // Always clear local authentication state.
    }
  },
);

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  initialized: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,

  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },

    setCredentials: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = Boolean(action.payload);
      state.loading = false;
      state.initialized = true;
      state.error = null;
    },

    clearCredentials: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.initialized = true;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    const addAuthCases = (thunk) => {
      builder
        .addCase(thunk.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state.loading = false;
          state.initialized = true;
          state.user = action.payload.user;
          state.isAuthenticated = Boolean(action.payload.user);
          state.error = null;
        })
        .addCase(thunk.rejected, (state, action) => {
          state.loading = false;
          state.initialized = true;
          state.error = action.payload || 'Authentication failed.';
        });
    };

    addAuthCases(registerUser);
    addAuthCases(loginUser);
    addAuthCases(googleLoginUser);
    addAuthCases(adminGoogleLoginUser);

    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.user = action.payload.user;
        state.isAuthenticated = Boolean(action.payload.user);
        state.error = null;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.loading = false;
        state.initialized = true;
        state.user = null;
        state.isAuthenticated = false;
      })

      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.loading = false;
        state.initialized = true;
        state.error = null;
      });
  },
});

export const {
  clearAuthError,
  clearCredentials,
  setCredentials,
} = authSlice.actions;

export default authSlice.reducer;

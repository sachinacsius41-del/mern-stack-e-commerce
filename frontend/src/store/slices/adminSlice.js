
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../api/apiSlice';

export const fetchAdminDashboard = createAsyncThunk(
  'admin/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/admin/dashboard');

      // Supports common API response wrappers.
      const result =
        response.data?.data ??
        response.data?.dashboard ??
        response.data;

      return {
        stats: result?.stats ?? result ?? {},
        recentOrders: result?.recentOrders ?? result?.orders ?? [],
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Failed to load admin dashboard.'
      );
    }
  }
);

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    stats: {},
    recentOrders: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload.stats;
        state.recentOrders = action.payload.recentOrders;
      })
      .addCase(fetchAdminDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || 'Something went wrong.';
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;

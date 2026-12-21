
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import couponService from '../../services/couponService';

export const validateCoupon = createAsyncThunk(
  'coupons/validate',
  async ({ code, subtotal }, { rejectWithValue }) => {
    try {
      return await couponService.validateCoupon(code, subtotal);
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || 'Invalid or expired coupon.',
      );
    }
  },
);

const couponSlice = createSlice({
  name: 'coupons',
  initialState: {
    appliedCoupon: null,
    discount: 0,
    loading: false,
    error: null,
  },
  reducers: {
    clearCoupon: (state) => {
      state.appliedCoupon = null;
      state.discount = 0;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(validateCoupon.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(validateCoupon.fulfilled, (state, action) => {
        state.loading = false;
        const result = action.payload;
        state.appliedCoupon = result.coupon || result.data?.coupon || result;
        state.discount =
          result.discount ??
          result.data?.discount ??
          result.coupon?.discountAmount ??
          0;
      })
      .addCase(validateCoupon.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.appliedCoupon = null;
        state.discount = 0;
      });
  },
});

export const { clearCoupon } = couponSlice.actions;
export default couponSlice.reducer;


import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import orderService from '../../services/orderService';

const getError = (error) =>
  error.response?.data?.message || 'Order request failed.';

export const createOrder = createAsyncThunk(
  'orders/create',
  async (orderData, { rejectWithValue }) => {
    try {
      return await orderService.createOrder(orderData);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const fetchMyOrders = createAsyncThunk(
  'orders/fetchMine',
  async (params = {}, { rejectWithValue }) => {
    try {
      return await orderService.getMyOrders(params);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const fetchOrderById = createAsyncThunk(
  'orders/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      return await orderService.getOrderById(id);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const cancelOrder = createAsyncThunk(
  'orders/cancel',
  async ({ id, reason = '' }, { rejectWithValue }) => {
    try {
      return await orderService.cancelOrder(id, reason);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    orders: [],
    selectedOrder: null,
    pagination: null,
    loading: false,
    detailsLoading: false,
    error: null,
  },
  reducers: {
    clearSelectedOrder: (state) => {
      state.selectedOrder = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.fulfilled, (state, action) => {
        const order = action.payload.order || action.payload.data?.order;
        if (order) state.selectedOrder = order;
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.loading = false;
        const result = action.payload;
        state.orders = result.orders || result.data?.orders || [];
        state.pagination = result.pagination || result.data?.pagination || null;
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchOrderById.pending, (state) => {
        state.detailsLoading = true;
        state.error = null;
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.detailsLoading = false;
        state.selectedOrder =
          action.payload.order || action.payload.data?.order || action.payload;
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        state.detailsLoading = false;
        state.error = action.payload;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const updatedOrder = action.payload.order || action.payload.data?.order;
        if (updatedOrder) {
          state.orders = state.orders.map((order) =>
            order._id === updatedOrder._id ? updatedOrder : order,
          );
          if (state.selectedOrder?._id === updatedOrder._id) {
            state.selectedOrder = updatedOrder;
          }
        }
      })
      .addMatcher(
        (action) =>
          [createOrder, cancelOrder].some((thunk) => thunk.rejected.match(action)),
        (state, action) => {
          state.error = action.payload;
        },
      );
  },
});

export const { clearSelectedOrder } = orderSlice.actions;
export default orderSlice.reducer;


import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import cartService from '../../services/cartService';

const getError = (error) =>
  error.response?.data?.message || error.message || 'Cart request failed.';

export const fetchCart = createAsyncThunk(
  'cart/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await cartService.getCart();
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const addCartItem = createAsyncThunk(
  'cart/add',
  async ({ productId, quantity = 1, variant = {} }, { rejectWithValue }) => {
    try {
      return await cartService.addToCart(productId, quantity, variant);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const updateCartItem = createAsyncThunk(
  'cart/update',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      return await cartService.updateCartItem(itemId, quantity);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const removeCartItem = createAsyncThunk(
  'cart/remove',
  async (itemId, { rejectWithValue }) => {
    try {
      await cartService.removeCartItem(itemId);
      return itemId;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const clearCart = createAsyncThunk(
  'cart/clear',
  async (_, { rejectWithValue }) => {
    try {
      await cartService.clearCart();
      return true;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    subtotal: 0,
    totalItems: 0,
    loading: false,
    error: null,
  },
  reducers: {
    resetCart: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.totalItems = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false;
        const cart = action.payload.cart || action.payload.data?.cart || action.payload;
        state.items = cart.items || [];
        state.subtotal = cart.subtotal || 0;
        state.totalItems = cart.totalItems || state.items.reduce(
          (total, item) => total + Number(item.quantity || 0),
          0,
        );
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(addCartItem.fulfilled, (state, action) => {
        const cart = action.payload.cart || action.payload.data?.cart || action.payload;
        state.items = cart.items || state.items;
        state.subtotal = cart.subtotal ?? state.subtotal;
        state.totalItems = cart.totalItems ?? state.totalItems;
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const cart = action.payload.cart || action.payload.data?.cart || action.payload;
        state.items = cart.items || state.items;
        state.subtotal = cart.subtotal ?? state.subtotal;
        state.totalItems = cart.totalItems ?? state.totalItems;
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = state.items.filter(
          (item) => item._id !== action.payload && item.id !== action.payload,
        );
      })
      .addCase(clearCart.fulfilled, (state) => {
        state.items = [];
        state.subtotal = 0;
        state.totalItems = 0;
      })
      .addMatcher(
        (action) =>
          [addCartItem, updateCartItem, removeCartItem, clearCart].some(
            (thunk) => thunk.rejected.match(action),
          ),
        (state, action) => {
          state.error = action.payload;
        },
      );
  },
});

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;


import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import wishlistService from '../../services/wishlistService';

const getError = (error) =>
  error.response?.data?.message || 'Wishlist request failed.';

const getWishlistProducts = (response) => {
  const wishlist =
    response?.wishlist ||
    response?.data?.wishlist ||
    response?.data ||
    response;

  return wishlist?.products || wishlist?.items || [];
};

export const fetchWishlist = createAsyncThunk(
  'wishlist/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await wishlistService.getWishlist();
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const addWishlistItem = createAsyncThunk(
  'wishlist/add',
  async (productId, { rejectWithValue }) => {
    try {
      return await wishlistService.addToWishlist(productId);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const removeWishlistItem = createAsyncThunk(
  'wishlist/remove',
  async (productId, { rejectWithValue }) => {
    try {
      await wishlistService.removeFromWishlist(productId);
      return productId;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

const wishlistSlice = createSlice({
  name: 'wishlist',

  initialState: {
    items: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false;
        state.items = getWishlistProducts(action.payload);
      })

      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(addWishlistItem.fulfilled, (state, action) => {
        state.items = getWishlistProducts(action.payload);
        state.error = null;
      })

      .addCase(removeWishlistItem.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => {
          const productId =
            item.product?._id ||
            item.product ||
            item._id;

          return String(productId) !== String(action.payload);
        });

        state.error = null;
      })

      .addMatcher(
        (action) =>
          [addWishlistItem, removeWishlistItem].some((thunk) =>
            thunk.rejected.match(action),
          ),
        (state, action) => {
          state.error = action.payload;
        },
      );
  },
});

export default wishlistSlice.reducer;


import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import addressService from '../../services/addressService';

const getError = (error) =>
  error.response?.data?.message || 'Address request failed.';

export const fetchAddresses = createAsyncThunk(
  'addresses/fetch',
  async (_, { rejectWithValue }) => {
    try {
      return await addressService.getAddresses();
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const createAddress = createAsyncThunk(
  'addresses/create',
  async (addressData, { rejectWithValue }) => {
    try {
      return await addressService.createAddress(addressData);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const updateAddress = createAsyncThunk(
  'addresses/update',
  async ({ id, addressData }, { rejectWithValue }) => {
    try {
      return await addressService.updateAddress(id, addressData);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const deleteAddress = createAsyncThunk(
  'addresses/delete',
  async (id, { rejectWithValue }) => {
    try {
      await addressService.deleteAddress(id);
      return id;
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

export const setDefaultAddress = createAsyncThunk(
  'addresses/setDefault',
  async (id, { rejectWithValue }) => {
    try {
      return await addressService.setDefaultAddress(id);
    } catch (error) {
      return rejectWithValue(getError(error));
    }
  },
);

const addressSlice = createSlice({
  name: 'addresses',
  initialState: {
    addresses: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAddresses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.loading = false;
        const result = action.payload;
        state.addresses = result.addresses || result.data?.addresses || [];
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAddress.fulfilled, (state, action) => {
        const address = action.payload.address || action.payload.data?.address;
        if (address) state.addresses.push(address);
      })
      .addCase(updateAddress.fulfilled, (state, action) => {
        const address = action.payload.address || action.payload.data?.address;
        if (address) {
          state.addresses = state.addresses.map((item) =>
            item._id === address._id ? address : item,
          );
        }
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.filter(
          (item) => item._id !== action.payload,
        );
      })
      .addCase(setDefaultAddress.fulfilled, (state, action) => {
        const address = action.payload.address || action.payload.data?.address;
        if (address) {
          state.addresses = state.addresses.map((item) => ({
            ...item,
            isDefault: item._id === address._id,
          }));
        }
      })
      .addMatcher(
        (action) =>
          [createAddress, updateAddress, deleteAddress, setDefaultAddress].some(
            (thunk) => thunk.rejected.match(action),
          ),
        (state, action) => {
          state.error = action.payload;
        },
      );
  },
});

export default addressSlice.reducer;

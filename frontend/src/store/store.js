
import { configureStore } from '@reduxjs/toolkit';

import authReducer from './slices/authSlice';
import adminReducer from './slices/adminSlice';
import addressReducer from './slices/addressSlice';
import cartReducer from './slices/cartSlice';
import categoryReducer from './slices/categorySlice';
import couponReducer from './slices/couponSlice';
import orderReducer from './slices/orderSlice';
import productReducer from './slices/productSlice';
import wishlistReducer from './slices/wishlistSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    admin: adminReducer,
    addresses: addressReducer,
    cart: cartReducer,
    categories: categoryReducer,
    coupons: couponReducer,
    orders: orderReducer,
    products: productReducer,
    wishlist: wishlistReducer,
  },
  devTools: import.meta.env.DEV,
});

export default store;


import { Navigate, Route, Routes } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import AdminLayout from '../layouts/AdminLayout';

// Common components
import ProtectedRoute from '../components/common/ProtectedRoute';

// Customer authentication pages
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import ForgotPassword from '../pages/auth/ForgotPassword';
import ResetPassword from '../pages/auth/ResetPassword';

// Admin authentication pages
import AdminLogin from '../pages/admin/AdminLogin';
import AdminForgotPassword from '../pages/admin/AdminForgotPassword';
import AdminResetPassword from '../pages/admin/AdminResetPassword';

// Customer pages
import Home from '../pages/customer/Home';
import About from '../pages/customer/About';
import Account from '../pages/customer/Account';
import Addresses from '../pages/customer/Addresses';
import Cart from '../pages/customer/Cart';
import CustomerCategories from '../pages/customer/Categories';
import Checkout from '../pages/customer/Checkout';
import Contact from '../pages/customer/Contact';
import MyOrders from '../pages/customer/MyOrders';
import CustomerOrderDetails from '../pages/customer/OrderDetails';
import OrderSuccess from '../pages/customer/OrderSuccess';
import ProductDetails from '../pages/customer/ProductDetails';
import Profile from '../pages/customer/Profile';
import Shop from '../pages/customer/Shop';
import Wishlist from '../pages/customer/Wishlist';
import CustomerReviews from '../pages/customer/Reviews';

// Admin dashboard pages
import Dashboard from '../pages/admin/Dashboard';
import Chat from '../pages/admin/Chat';
import AdminProfile from '../pages/admin/AdminProfile';

import Products from '../pages/admin/Products';
import AddProduct from '../pages/admin/AddProduct';
import EditProduct from '../pages/admin/EditProduct';

import AdminCategories from '../pages/admin/Categories';
import EditCategory from '../pages/admin/EditCategory';

import Orders from '../pages/admin/Orders';
import AdminOrderDetails from '../pages/admin/OrderDetails';

import Coupons from '../pages/admin/Coupons';
import Banners from '../pages/admin/Banners';
import Customers from '../pages/admin/Customers';
import Enquiries from '../pages/admin/Enquiries';
import Inventory from '../pages/admin/Inventory';
import Reports from '../pages/admin/Reports';
import AdminReviews from '../pages/admin/Reviews';
import Settings from '../pages/admin/Settings';

function AppRoutes() {
  return (
    <Routes>
      {/* ========================================
          AUTHENTICATION ROUTES
      ======================================== */}

      <Route element={<AuthLayout />}>
        {/* Customer authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        <Route
          path="/reset-password/:token"
          element={<ResetPassword />}
        />

        {/* Admin authentication */}
        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        <Route
          path="/admin/forgot-password"
          element={<AdminForgotPassword />}
        />

        <Route
          path="/admin/reset-password/:token"
          element={<AdminResetPassword />}
        />
      </Route>

      {/* ========================================
          CUSTOMER STOREFRONT
      ======================================== */}

      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />

        <Route path="/about" element={<About />} />

        <Route path="/shop" element={<Shop />} />

        <Route
          path="/categories"
          element={<CustomerCategories />}
        />

        <Route
          path="/product/:id"
          element={<ProductDetails />}
        />

        <Route
          path="/contact"
          element={<Contact />}
        />

        {/* Public customer reviews */}
        <Route
          path="/reviews"
          element={<CustomerReviews />}
        />

        {/* Protected customer account routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['customer', 'admin']} />
          }
        >
          <Route path="/account" element={<Account />} />

          <Route path="/profile" element={<Profile />} />

          <Route path="/addresses" element={<Addresses />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/my-orders" element={<MyOrders />} />

          <Route
            path="/order/:id"
            element={<CustomerOrderDetails />}
          />

          <Route
            path="/order-success/:id"
            element={<OrderSuccess />}
          />
        </Route>
      </Route>

      {/* ========================================
          PROTECTED ADMIN DASHBOARD
      ======================================== */}

      <Route
        element={<ProtectedRoute allowedRoles={['admin']} />}
      >
        <Route path="/admin" element={<AdminLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

       {/* Dashboard */}
<Route
  path="dashboard"
  element={<Dashboard />}
/>

{/* Live Chat */}
<Route
  path="chat"
  element={<Chat />}
/>

{/* Admin Profile */}
<Route
  path="profile"
  element={<AdminProfile />}
/>

          {/* Products */}
          <Route
            path="products"
            element={<Products />}
          />

          <Route
            path="products/add"
            element={<AddProduct />}
          />

          <Route
            path="products/edit/:id"
            element={<EditProduct />}
          />

          {/* Orders */}
          <Route
            path="orders"
            element={<Orders />}
          />

          <Route
            path="orders/:id"
            element={<AdminOrderDetails />}
          />

          {/* Categories */}
          <Route
            path="categories"
            element={<AdminCategories />}
          />

          <Route
            path="categories/edit/:id"
            element={<EditCategory />}
          />

          {/* Inventory */}
          <Route
            path="inventory"
            element={<Inventory />}
          />

          {/* Marketing */}
          <Route
            path="coupons"
            element={<Coupons />}
          />

          <Route
            path="banners"
            element={<Banners />}
          />

          {/* Customers */}
          <Route
            path="customers"
            element={<Customers />}
          />

          <Route
            path="enquiries"
            element={<Enquiries />}
          />

          {/* Admin Reviews */}
          <Route
            path="reviews"
            element={<AdminReviews />}
          />

          {/* Analytics and Settings */}
          <Route
            path="reports"
            element={<Reports />}
          />

          <Route
            path="settings"
            element={<Settings />}
          />
        </Route>
      </Route>

      {/* ========================================
          FALLBACK ROUTE
      ======================================== */}

      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;


import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';

// ============================================
// ADMIN DASHBOARD STATISTICS
// ============================================

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalCustomers,
    totalProducts,
    totalOrders,
    totalCategories,
    pendingReviews,
    revenueResult,
    recentOrders,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),

    Product.countDocuments(),

    Order.countDocuments(),

    Category.countDocuments(),

    Review.countDocuments({ status: 'pending' }),

    Order.aggregate([
      {
        $match: {
          paymentStatus: 'paid',
        },
      },
      {
        $group: {
          _id: null,
          revenue: {
            $sum: '$totalAmount',
          },
        },
      },
    ]),

    Order.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .populate('user', 'name email')
      .lean(),
  ]);

  // Diagnostic information for Render logs
  console.log('ADMIN DASHBOARD CUSTOMER COUNT:', totalCustomers);

  const revenue = revenueResult[0]?.revenue || 0;

  res.status(200).json({
    success: true,

    stats: {
      totalUsers: totalCustomers,
      totalCustomers,
      totalProducts,
      totalOrders,
      totalCategories,
      pendingReviews,
      revenue,
    },

    recentOrders,
  });
});

// ============================================
// GET ALL CUSTOMERS
// ============================================

export const getUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);

  const limit = Math.min(
    100,
    Math.max(1, Number(req.query.limit) || 20)
  );

  const search = String(req.query.search || '').trim();

  const filter = {
    role: 'customer',
  };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password -passwordResetToken -passwordResetExpires')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// ============================================
// UPDATE CUSTOMER BLOCK STATUS
// ============================================

export const updateUserStatus = asyncHandler(async (req, res) => {
  const { isBlocked } = req.body;

  if (typeof isBlocked !== 'boolean') {
    throw new ApiError(400, 'isBlocked must be true or false.');
  }

  const user = await User.findOneAndUpdate(
    {
      _id: req.params.id,
      role: 'customer',
    },
    {
      isBlocked,
    },
    {
      returnDocument: 'after',
      runValidators: true,
    }
  );

  if (!user) {
    throw new ApiError(404, 'Customer not found.');
  }

  res.status(200).json({
    success: true,
    message: isBlocked
      ? 'Customer blocked.'
      : 'Customer unblocked.',
    user,
  });
});


import Order from '../models/Order.js';
import User from '../models/User.js';
import Product from '../models/Product.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getSalesReport = asyncHandler(async (req, res) => {
  const from = req.query.from ? new Date(req.query.from) : new Date(0);
  const to = req.query.to ? new Date(req.query.to) : new Date();

  to.setHours(23, 59, 59, 999);

  const match = {
    createdAt: { $gte: from, $lte: to },
    paymentStatus: 'paid',
  };

  const [summary, dailySales, orderStatuses] = await Promise.all([
    Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
          averageOrderValue: { $avg: '$total' },
        },
      },
    ]),
    Order.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: from, $lte: to } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  res.status(200).json({
    success: true,
    summary: summary[0] || {
      revenue: 0,
      orders: 0,
      averageOrderValue: 0,
    },
    dailySales,
    orderStatuses,
  });
});

export const getCustomerReport = asyncHandler(async (req, res) => {
  const [totalCustomers, newCustomers, blockedCustomers] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({
      role: 'customer',
      createdAt: {
        $gte: new Date(new Date().setDate(new Date().getDate() - 30)),
      },
    }),
    User.countDocuments({ role: 'customer', isBlocked: true }),
  ]);

  res.status(200).json({
    success: true,
    customers: {
      total: totalCustomers,
      newLast30Days: newCustomers,
      blocked: blockedCustomers,
    },
  });
});

export const getProductReport = asyncHandler(async (req, res) => {
  const [totalProducts, activeProducts, lowStockProducts, outOfStockProducts] =
    await Promise.all([
      Product.countDocuments(),
      Product.countDocuments({ isActive: true, status: 'active' }),
      Product.countDocuments({ isActive: true, stock: { $gt: 0, $lte: 5 } }),
      Product.countDocuments({ isActive: true, stock: 0 }),
    ]);

  const lowStockList = await Product.find({
    isActive: true,
    stock: { $lte: 5 },
  })
    .select('name sku stock')
    .sort({ stock: 1 })
    .limit(20);

  res.status(200).json({
    success: true,
    products: {
      total: totalProducts,
      active: activeProducts,
      lowStock: lowStockProducts,
      outOfStock: outOfStockProducts,
    },
    lowStockList,
  });
});

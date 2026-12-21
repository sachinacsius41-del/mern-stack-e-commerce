
import mongoose from 'mongoose';
import Product from '../models/Product.js';

export const reserveInventory = async (items, session = null) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order items are required.');
  }

  const quantities = new Map();

  for (const item of items) {
    const productId = String(item.product || item.productId || '');
    const quantity = Number(item.quantity);

    if (!mongoose.isValidObjectId(productId)) {
      throw new Error('Invalid product ID.');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error('Invalid product quantity.');
    }

    quantities.set(
      productId,
      (quantities.get(productId) || 0) + quantity
    );
  }

  const reserved = [];

  try {
    for (const [productId, quantity] of quantities) {
      const product = await Product.findOneAndUpdate(
        {
          _id: productId,
          stock: { $gte: quantity },
          isActive: true,
        },
        {
          $inc: { stock: -quantity },
        },
        {
          new: true,
          session,
        }
      );

      if (!product) {
        throw new Error(
          `Product ${productId} is unavailable or has insufficient stock.`
        );
      }

      reserved.push({ productId, quantity });
    }

    return reserved;
  } catch (error) {
    if (!session) {
      await releaseInventory(reserved);
    }

    throw error;
  }
};

export const releaseInventory = async (items, session = null) => {
  if (!Array.isArray(items) || items.length === 0) {
    return;
  }

  const operations = items.map((item) => ({
    updateOne: {
      filter: {
        _id: item.productId || item.product,
      },
      update: {
        $inc: {
          stock: Number(item.quantity),
        },
      },
    },
  }));

  await Product.bulkWrite(operations, {
    session,
  });
};

export const checkInventory = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Cart is empty.');
  }

  const results = [];

  for (const item of items) {
    const productId = item.product || item.productId;
    const quantity = Number(item.quantity);

    const product = await Product.findById(productId).select(
      'name stock isActive'
    );

    if (!product || !product.isActive) {
      throw new Error('One or more products are unavailable.');
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error(`Invalid quantity for ${product.name}.`);
    }

    if (product.stock < quantity) {
      throw new Error(
        `Insufficient stock for ${product.name}. Available: ${product.stock}.`
      );
    }

    results.push({
      productId: product._id,
      name: product.name,
      requested: quantity,
      available: product.stock,
    });
  }

  return results;
};

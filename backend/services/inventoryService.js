
import mongoose from 'mongoose';
import Product from '../models/Product.js';

const getProductId = (item) => {
  const product = item.product || item.productId;

  if (product && typeof product === 'object' && product._id) {
    return String(product._id);
  }

  return String(product || '');
};

const getVariantId = (item) => (
  item.variantId ? String(item.variantId) : null
);

const getQuantity = (item) => {
  const quantity = Number(item.quantity);

  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error('Invalid product quantity.');
  }

  return quantity;
};

const hasColorSizeVariants = (product) => (
  (product.variants || []).some(
    (variant) => (
      variant.color?.trim() &&
      variant.size?.trim()
    )
  )
);

const groupInventoryItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Order items are required.');
  }

  const grouped = new Map();

  for (const item of items) {
    const productId = getProductId(item);
    const variantId = getVariantId(item);
    const quantity = getQuantity(item);

    if (!mongoose.isValidObjectId(productId)) {
      throw new Error('Invalid product ID.');
    }

    if (variantId && !mongoose.isValidObjectId(variantId)) {
      throw new Error('Invalid product variant ID.');
    }

    const key = `${productId}:${variantId || 'default'}`;
    const existing = grouped.get(key);

    if (existing) {
      existing.quantity += quantity;
    } else {
      grouped.set(key, {
        productId,
        variantId,
        quantity,
      });
    }
  }

  return [...grouped.values()];
};

/**
 * Reserve stock during order creation.
 */
export const reserveInventory = async (items, session = null) => {
  const quantities = groupInventoryItems(items);
  const reserved = [];

  try {
    for (const item of quantities) {
      const activeFilter = {
        _id: item.productId,
        isActive: true,
        status: 'active',
        stock: { $gte: item.quantity },
      };

      let product;

      if (item.variantId) {
        product = await Product.findOneAndUpdate(
          {
            ...activeFilter,
            variants: {
              $elemMatch: {
                _id: new mongoose.Types.ObjectId(item.variantId),
                color: { $type: 'string', $ne: '' },
                size: { $type: 'string', $ne: '' },
                stock: { $gte: item.quantity },
              },
            },
          },
          {
            $inc: {
              'variants.$.stock': -item.quantity,
              stock: -item.quantity,
            },
          },
          {
            new: true,
            session,
          }
        );
      } else {
        product = await Product.findOneAndUpdate(
          {
            ...activeFilter,
            $nor: [{
              variants: {
                $elemMatch: {
                  color: { $type: 'string', $ne: '' },
                  size: { $type: 'string', $ne: '' },
                },
              },
            }],
          },
          {
            $inc: {
              stock: -item.quantity,
            },
          },
          {
            new: true,
            session,
          }
        );
      }

      if (!product) {
        throw new Error(
          item.variantId
            ? 'Selected color and size are unavailable or have insufficient stock.'
            : `Product ${item.productId} is unavailable or has insufficient stock.`
        );
      }

      reserved.push({
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
      });
    }

    return reserved;
  } catch (error) {
    if (!session && reserved.length > 0) {
      await releaseInventory(reserved);
    }

    throw error;
  }
};

/**
 * Restore stock after cancellation or failed order.
 */
export const releaseInventory = async (items, session = null) => {
  if (!Array.isArray(items) || items.length === 0) {
    return;
  }

  const quantities = groupInventoryItems(items);

  const operations = quantities.map((item) => {
    if (item.variantId) {
      return {
        updateOne: {
          filter: {
            _id: item.productId,
            variants: {
              $elemMatch: {
                _id: new mongoose.Types.ObjectId(item.variantId),
                color: { $type: 'string', $ne: '' },
                size: { $type: 'string', $ne: '' },
              },
            },
          },
          update: {
            $inc: {
              'variants.$.stock': item.quantity,
              stock: item.quantity,
            },
          },
        },
      };
    }

    return {
      updateOne: {
        filter: {
          _id: item.productId,
        },
        update: {
          $inc: {
            stock: item.quantity,
          },
        },
      },
    };
  });

  const result = await Product.bulkWrite(operations, {
    session,
  });

  if (result.matchedCount !== operations.length) {
    throw new Error(
      'Some product inventory could not be restored. Please verify inventory manually.'
    );
  }
};

/**
 * Check stock without reserving it.
 */
export const checkInventory = async (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Cart is empty.');
  }

  const quantities = groupInventoryItems(items);
  const results = [];

  for (const item of quantities) {
    const product = await Product.findOne({
      _id: item.productId,
      isActive: true,
      status: 'active',
    }).select('name stock variants');

    if (!product) {
      throw new Error('One or more products are unavailable.');
    }

    let available;
    let variant = null;

    if (item.variantId) {
      variant = product.variants.id(item.variantId);

      if (
        !variant ||
        !variant.color?.trim() ||
        !variant.size?.trim()
      ) {
        throw new Error(
          `Selected variant for ${product.name} is unavailable.`
        );
      }

      available = Number(variant.stock || 0);
    } else {
      if (hasColorSizeVariants(product)) {
        throw new Error(
          `Please select a color and size for ${product.name}.`
        );
      }

      available = Number(product.stock || 0);
    }

    if (available < item.quantity) {
      const variantLabel = variant
        ? ` (${variant.color}, ${variant.size})`
        : '';

      throw new Error(
        `Insufficient stock for ${product.name}${variantLabel}. Available: ${available}.`
      );
    }

    results.push({
      productId: product._id,
      variantId: item.variantId,
      name: product.name,
      color: variant?.color || null,
      size: variant?.size || null,
      requested: item.quantity,
      available,
    });
  }

  return results;
};

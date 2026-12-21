
import 'dotenv/config';
import mongoose from 'mongoose';

import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';

const categories = [
  {
    name: "Men's Clothing",
    slug: 'mens-clothing',
    description: 'Premium everyday clothing for men.',
    sortOrder: 1,
  },
  {
    name: "Women's Clothing",
    slug: 'womens-clothing',
    description: 'Elegant everyday clothing for women.',
    sortOrder: 2,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Thoughtful accessories for everyday style.',
    sortOrder: 3,
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    description: 'Comfortable and timeless footwear.',
    sortOrder: 4,
  },
];

const products = [
  {
    name: 'Premium Oxford Shirt',
    slug: 'premium-oxford-shirt',
    sku: 'MAI-MEN-001',
    description: 'A refined Oxford shirt designed for effortless everyday elegance. A versatile wardrobe essential.',
    shortDescription: 'A timeless premium Oxford shirt.',
    categorySlug: 'mens-clothing',
    price: 2499,
    salePrice: 1799,
    stock: 35,
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'shirt', 'oxford', 'premium', 'new-arrival'],
  },
  {
    name: 'Classic Essential T-Shirt',
    slug: 'classic-essential-t-shirt',
    sku: 'MAI-MEN-002',
    description: 'A clean, versatile T-shirt with a timeless silhouette. Made for comfortable everyday styling.',
    shortDescription: 'Your everyday wardrobe essential.',
    categorySlug: 'mens-clothing',
    price: 1299,
    salePrice: 899,
    stock: 50,
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 't-shirt', 'casual', 'essential'],
  },
  {
    name: 'Modern Slim Fit Trousers',
    slug: 'modern-slim-fit-trousers',
    sku: 'MAI-MEN-003',
    description: 'Modern slim-fit trousers with a clean finish. Designed to transition effortlessly from work to weekend.',
    shortDescription: 'Smart trousers with a modern fit.',
    categorySlug: 'mens-clothing',
    price: 2999,
    salePrice: 2199,
    stock: 25,
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'trousers', 'formal', 'smart-casual'],
  },
  {
    name: 'Relaxed Linen Overshirt',
    slug: 'relaxed-linen-overshirt',
    sku: 'MAI-MEN-004',
    description: 'A relaxed layering piece with an understated silhouette. Perfect for a considered casual look.',
    shortDescription: 'Relaxed premium layering.',
    categorySlug: 'mens-clothing',
    price: 3299,
    salePrice: 2499,
    stock: 18,
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'overshirt', 'linen', 'layering'],
  },
  {
    name: 'Elegant Satin Blouse',
    slug: 'elegant-satin-blouse',
    sku: 'MAI-WOM-001',
    description: 'An elegant blouse with a fluid silhouette. A versatile piece for both refined everyday and occasion styling.',
    shortDescription: 'Effortless elegance for every occasion.',
    categorySlug: 'womens-clothing',
    price: 2799,
    salePrice: 1999,
    stock: 22,
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1564257577-9c9c5e9e6f0a?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'blouse', 'satin', 'elegant'],
  },
  {
    name: 'Everyday Knit Top',
    slug: 'everyday-knit-top',
    sku: 'MAI-WOM-002',
    description: 'A versatile knit top with a minimal design. Made for easy pairing and everyday comfort.',
    shortDescription: 'Minimal style, everyday comfort.',
    categorySlug: 'womens-clothing',
    price: 1899,
    salePrice: 1399,
    stock: 30,
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'knitwear', 'top', 'casual'],
  },
  {
    name: 'Minimal Everyday Tote',
    slug: 'minimal-everyday-tote',
    sku: 'MAI-ACC-001',
    description: 'A practical everyday tote with a clean, understated aesthetic. Designed to complement your daily essentials.',
    shortDescription: 'A refined everyday carry-all.',
    categorySlug: 'accessories',
    price: 3499,
    salePrice: 2799,
    stock: 15,
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=85',
    tags: ['bag', 'tote', 'accessories', 'women'],
  },
  {
    name: 'Classic Crossbody Bag',
    slug: 'classic-crossbody-bag',
    sku: 'MAI-ACC-002',
    description: 'A compact crossbody bag with a timeless shape. An easy companion for everyday outings.',
    shortDescription: 'Timeless design in a compact form.',
    categorySlug: 'accessories',
    price: 2999,
    salePrice: 2299,
    stock: 20,
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85',
    tags: ['bag', 'crossbody', 'accessories'],
  },
  {
    name: 'Essential White Sneakers',
    slug: 'essential-white-sneakers',
    sku: 'MAI-FOOT-001',
    description: 'Clean everyday sneakers with a versatile look. Designed to complement both casual and smart-casual outfits.',
    shortDescription: 'A clean everyday footwear essential.',
    categorySlug: 'footwear',
    price: 3999,
    salePrice: 3199,
    stock: 24,
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85',
    tags: ['sneakers', 'shoes', 'footwear', 'casual'],
  },
  {
    name: 'Classic Leather Belt',
    slug: 'classic-leather-belt',
    sku: 'MAI-ACC-003',
    description: 'A timeless belt with a minimal finish. An understated accessory for everyday and formal styling.',
    shortDescription: 'The finishing touch to your outfit.',
    categorySlug: 'accessories',
    price: 1599,
    salePrice: 1199,
    stock: 40,
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1624222247344-550fb8f6c6b5?auto=format&fit=crop&w=1000&q=85',
    tags: ['belt', 'leather', 'accessories', 'men'],
  },
];

async function seedProducts() {
  try {
    await connectDB();

    const categoryMap = {};

    for (const categoryData of categories) {
      const category = await Category.findOneAndUpdate(
        { name: categoryData.name },
        {
          $setOnInsert: {
            ...categoryData,
            isActive: true,
          },
        },
        {
          new: true,
          upsert: true,
          setDefaultsOnInsert: true,
        }
      );

      categoryMap[categoryData.slug] = category._id;
      console.log(`Category ready: ${category.name}`);
    }

    let inserted = 0;
    let alreadyExists = 0;

    for (const item of products) {
      const productData = {
        name: item.name,
        slug: item.slug,
        sku: item.sku,
        description: item.description,
        shortDescription: item.shortDescription,
        category: categoryMap[item.categorySlug],
        brand: 'MAISON',
        price: item.price,
        salePrice: item.salePrice,
        stock: item.stock,
        images: [
          {
            url: item.image,
            publicId: '',
            alt: item.name,
          },
        ],
        tags: item.tags,
        isFeatured: item.isFeatured,
        isActive: true,
        status: 'active',
      };

      const result = await Product.updateOne(
        { sku: item.sku },
        { $setOnInsert: productData },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount > 0) {
        inserted++;
        console.log(`Added: ${item.name}`);
      } else {
        alreadyExists++;
        console.log(`Already exists: ${item.name}`);
      }
    }

    console.log('\n========== SEED SUMMARY ==========');
    console.log(`New products added: ${inserted}`);
    console.log(`Already existing: ${alreadyExists}`);
    console.log(`Products in this seed: ${products.length}`);
    console.log('==================================');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();

import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, '../.env'),
});

import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';

// ==========================================
// CATEGORIES
// ==========================================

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

// ==========================================
// PRODUCT DATA
// Original 30 products preserved.
// ==========================================

const products = [
  // MEN'S CLOTHING (8)
  {
    name: 'Premium Oxford Shirt',
    slug: 'premium-oxford-shirt',
    sku: 'MAI-MEN-001',
    categorySlug: 'mens-clothing',
    description: 'A refined Oxford shirt designed for effortless everyday elegance. A versatile wardrobe essential.',
    shortDescription: 'A timeless premium Oxford shirt.',
    price: 2499,
    salePrice: 1799,
    stock: 35,
    image: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'shirt', 'oxford', 'premium', 'new-arrival'],
    isFeatured: true,
  },
  {
    name: 'Classic Essential T-Shirt',
    slug: 'classic-essential-t-shirt',
    sku: 'MAI-MEN-002',
    categorySlug: 'mens-clothing',
    description: 'A clean, versatile T-shirt with a timeless silhouette. Made for comfortable everyday styling.',
    shortDescription: 'Your everyday wardrobe essential.',
    price: 1299,
    salePrice: 899,
    stock: 50,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 't-shirt', 'casual', 'essential'],
    isFeatured: true,
  },
  {
    name: 'Modern Slim Fit Trousers',
    slug: 'modern-slim-fit-trousers',
    sku: 'MAI-MEN-003',
    categorySlug: 'mens-clothing',
    description: 'Modern slim-fit trousers with a clean finish. Designed to transition effortlessly from work to weekend.',
    shortDescription: 'Smart trousers with a modern fit.',
    price: 2999,
    salePrice: 2199,
    stock: 25,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'trousers', 'formal'],
    isFeatured: true,
  },
  {
    name: 'Relaxed Linen Overshirt',
    slug: 'relaxed-linen-overshirt',
    sku: 'MAI-MEN-004',
    categorySlug: 'mens-clothing',
    description: 'A relaxed layering piece with an understated silhouette. Perfect for a considered casual look.',
    shortDescription: 'Relaxed premium layering.',
    price: 3299,
    salePrice: 2499,
    stock: 18,
    image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'overshirt', 'linen'],
  },
  {
    name: 'Premium Casual Hoodie',
    slug: 'premium-casual-hoodie',
    sku: 'MAI-MEN-005',
    categorySlug: 'mens-clothing',
    description: 'A comfortable premium hoodie with a contemporary silhouette and refined everyday appeal.',
    shortDescription: 'Elevated everyday comfort.',
    price: 2799,
    salePrice: 1999,
    stock: 28,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'hoodie', 'casual'],
  },
  {
    name: 'Classic Denim Jacket',
    slug: 'classic-denim-jacket',
    sku: 'MAI-MEN-006',
    categorySlug: 'mens-clothing',
    description: 'A timeless denim jacket designed to bring effortless character to everyday outfits.',
    shortDescription: 'A timeless layering essential.',
    price: 3999,
    salePrice: 2999,
    stock: 20,
    image: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'jacket', 'denim'],
    isFeatured: true,
  },
  {
    name: 'Premium Knit Sweater',
    slug: 'premium-knit-sweater',
    sku: 'MAI-MEN-007',
    categorySlug: 'mens-clothing',
    description: 'A sophisticated knit sweater with a comfortable feel and versatile styling.',
    shortDescription: 'Refined seasonal knitwear.',
    price: 3499,
    salePrice: 2699,
    stock: 22,
    image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'sweater', 'knitwear'],
  },
  {
    name: 'Essential Polo T-Shirt',
    slug: 'essential-polo-t-shirt',
    sku: 'MAI-MEN-008',
    categorySlug: 'mens-clothing',
    description: 'A polished polo T-shirt combining relaxed comfort with a smart casual aesthetic.',
    shortDescription: 'Smart casual, made effortless.',
    price: 1899,
    salePrice: 1399,
    stock: 40,
    image: 'https://images.unsplash.com/photo-1625910513413-5fc5a3d7b3a7?auto=format&fit=crop&w=1000&q=85',
    tags: ['men', 'polo', 't-shirt'],
  },

  // WOMEN'S CLOTHING (8)
  {
    name: 'Elegant Satin Blouse',
    slug: 'elegant-satin-blouse',
    sku: 'MAI-WOM-001',
    categorySlug: 'womens-clothing',
    description: 'An elegant blouse with a fluid silhouette. A versatile piece for refined everyday and occasion styling.',
    shortDescription: 'Effortless elegance for every occasion.',
    price: 2799,
    salePrice: 1999,
    stock: 22,
    image: 'https://images.unsplash.com/photo-1564257577-9c9c5e9e6f0a?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'blouse', 'satin'],
    isFeatured: true,
  },
  {
    name: 'Everyday Knit Top',
    slug: 'everyday-knit-top',
    sku: 'MAI-WOM-002',
    categorySlug: 'womens-clothing',
    description: 'A versatile knit top with a minimal design. Made for easy pairing and everyday comfort.',
    shortDescription: 'Minimal style, everyday comfort.',
    price: 1899,
    salePrice: 1399,
    stock: 30,
    image: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'knitwear', 'top'],
  },
  {
    name: 'Classic Summer Dress',
    slug: 'classic-summer-dress',
    sku: 'MAI-WOM-003',
    categorySlug: 'womens-clothing',
    description: 'A beautifully styled summer dress with a flattering silhouette and timeless appeal.',
    shortDescription: 'Your perfect summer statement.',
    price: 3499,
    salePrice: 2599,
    stock: 24,
    image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'dress', 'summer'],
    isFeatured: true,
  },
  {
    name: 'Premium Oversized Blazer',
    slug: 'premium-oversized-blazer',
    sku: 'MAI-WOM-004',
    categorySlug: 'womens-clothing',
    description: 'A contemporary oversized blazer that adds sophistication to both professional and casual looks.',
    shortDescription: 'Modern tailoring with elegance.',
    price: 4999,
    salePrice: 3799,
    stock: 16,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'blazer', 'formal'],
    isFeatured: true,
  },
  {
    name: 'Minimalist White Shirt',
    slug: 'minimalist-white-shirt',
    sku: 'MAI-WOM-005',
    categorySlug: 'womens-clothing',
    description: 'A crisp white shirt with a clean silhouette, designed for timeless wardrobe combinations.',
    shortDescription: 'A timeless wardrobe staple.',
    price: 2299,
    salePrice: 1699,
    stock: 32,
    image: 'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'shirt', 'white'],
  },
  {
    name: 'Elegant Casual Trousers',
    slug: 'elegant-casual-trousers',
    sku: 'MAI-WOM-006',
    categorySlug: 'womens-clothing',
    description: 'Elegant everyday trousers featuring a relaxed yet polished silhouette.',
    shortDescription: 'Comfort meets contemporary style.',
    price: 2899,
    salePrice: 2199,
    stock: 26,
    image: 'https://images.unsplash.com/photo-1506629905607-d9d6a4a5b4c7?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'trousers', 'casual'],
  },
  {
    name: 'Premium Ribbed Top',
    slug: 'premium-ribbed-top',
    sku: 'MAI-WOM-007',
    categorySlug: 'womens-clothing',
    description: 'A beautifully fitted ribbed top with a minimalist finish for versatile everyday styling.',
    shortDescription: 'Simple, elegant and versatile.',
    price: 1599,
    salePrice: 1199,
    stock: 38,
    image: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'top', 'ribbed'],
  },
  {
    name: 'Classic Denim Jeans',
    slug: 'classic-womens-denim-jeans',
    sku: 'MAI-WOM-008',
    categorySlug: 'womens-clothing',
    description: 'Classic denim jeans with a versatile fit designed for comfortable everyday wear.',
    shortDescription: 'Your everyday denim essential.',
    price: 2799,
    salePrice: 2099,
    stock: 30,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1000&q=85',
    tags: ['women', 'jeans', 'denim'],
  },

  // ACCESSORIES (7)
  {
    name: 'Minimal Everyday Tote',
    slug: 'minimal-everyday-tote',
    sku: 'MAI-ACC-001',
    categorySlug: 'accessories',
    description: 'A practical everyday tote with a clean, understated aesthetic. Designed to complement your daily essentials.',
    shortDescription: 'A refined everyday carry-all.',
    price: 3499,
    salePrice: 2799,
    stock: 15,
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=85',
    tags: ['bag', 'tote', 'accessories'],
    isFeatured: true,
  },
  {
    name: 'Classic Crossbody Bag',
    slug: 'classic-crossbody-bag',
    sku: 'MAI-ACC-002',
    categorySlug: 'accessories',
    description: 'A compact crossbody bag with a timeless shape. An easy companion for everyday outings.',
    shortDescription: 'Timeless design in a compact form.',
    price: 2999,
    salePrice: 2299,
    stock: 20,
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85',
    tags: ['bag', 'crossbody', 'accessories'],
  },
  {
    name: 'Classic Leather Belt',
    slug: 'classic-leather-belt',
    sku: 'MAI-ACC-003',
    categorySlug: 'accessories',
    description: 'A timeless belt with a minimal finish. An understated accessory for everyday and formal styling.',
    shortDescription: 'The finishing touch to your outfit.',
    price: 1599,
    salePrice: 1199,
    stock: 40,
    image: 'https://images.unsplash.com/photo-1624222247344-550fb8f6c6b5?auto=format&fit=crop&w=1000&q=85',
    tags: ['belt', 'leather', 'accessories'],
  },
  {
    name: 'Premium Sunglasses',
    slug: 'premium-sunglasses',
    sku: 'MAI-ACC-004',
    categorySlug: 'accessories',
    description: 'Contemporary sunglasses featuring a versatile design that completes any modern outfit.',
    shortDescription: 'A statement in everyday style.',
    price: 2299,
    salePrice: 1699,
    stock: 25,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1000&q=85',
    tags: ['sunglasses', 'accessories'],
    isFeatured: true,
  },
  {
    name: 'Minimalist Wrist Watch',
    slug: 'minimalist-wrist-watch',
    sku: 'MAI-ACC-005',
    categorySlug: 'accessories',
    description: 'A refined minimalist wristwatch designed to complement modern everyday dressing.',
    shortDescription: 'Timeless details, refined design.',
    price: 4999,
    salePrice: 3799,
    stock: 12,
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1000&q=85',
    tags: ['watch', 'accessories', 'premium'],
  },
  {
    name: 'Premium Leather Wallet',
    slug: 'premium-leather-wallet',
    sku: 'MAI-ACC-006',
    categorySlug: 'accessories',
    description: 'A compact and practical wallet with a timeless leather-inspired finish.',
    shortDescription: 'Everyday essentials, elevated.',
    price: 1999,
    salePrice: 1499,
    stock: 32,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=85',
    tags: ['wallet', 'leather', 'accessories'],
  },
  {
    name: 'Elegant Everyday Backpack',
    slug: 'elegant-everyday-backpack',
    sku: 'MAI-ACC-007',
    categorySlug: 'accessories',
    description: 'A versatile backpack designed for everyday functionality with a clean modern aesthetic.',
    shortDescription: 'Designed for life on the move.',
    price: 3999,
    salePrice: 2999,
    stock: 18,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85',
    tags: ['backpack', 'bag', 'accessories'],
  },

  // FOOTWEAR (7)
  {
    name: 'Essential White Sneakers',
    slug: 'essential-white-sneakers',
    sku: 'MAI-FOOT-001',
    categorySlug: 'footwear',
    description: 'Clean everyday sneakers with a versatile look. Designed to complement casual and smart-casual outfits.',
    shortDescription: 'A clean everyday footwear essential.',
    price: 3999,
    salePrice: 3199,
    stock: 24,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85',
    tags: ['sneakers', 'shoes', 'footwear'],
    isFeatured: true,
  },
  {
    name: 'Classic Leather Loafers',
    slug: 'classic-leather-loafers',
    sku: 'MAI-FOOT-002',
    categorySlug: 'footwear',
    description: 'Elegant loafers with a timeless silhouette, ideal for smart casual and formal occasions.',
    shortDescription: 'Classic footwear with refined appeal.',
    price: 4499,
    salePrice: 3499,
    stock: 20,
    image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=85',
    tags: ['loafers', 'shoes', 'footwear'],
  },
  {
    name: 'Modern Running Sneakers',
    slug: 'modern-running-sneakers',
    sku: 'MAI-FOOT-003',
    categorySlug: 'footwear',
    description: 'Sport-inspired sneakers designed for everyday movement and contemporary casual styling.',
    shortDescription: 'Comfort for every step.',
    price: 4999,
    salePrice: 3799,
    stock: 26,
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=85',
    tags: ['sneakers', 'running', 'footwear'],
  },
  {
    name: 'Premium Casual Sandals',
    slug: 'premium-casual-sandals',
    sku: 'MAI-FOOT-004',
    categorySlug: 'footwear',
    description: 'Comfortable casual sandals featuring a simple and versatile everyday design.',
    shortDescription: 'Relaxed everyday footwear.',
    price: 1999,
    salePrice: 1499,
    stock: 35,
    image: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=1000&q=85',
    tags: ['sandals', 'casual', 'footwear'],
  },
  {
    name: 'Elegant Women Heels',
    slug: 'elegant-women-heels',
    sku: 'MAI-FOOT-005',
    categorySlug: 'footwear',
    description: 'Sophisticated heels designed to add an elegant finishing touch to occasion outfits.',
    shortDescription: 'Elegance with every step.',
    price: 3599,
    salePrice: 2699,
    stock: 18,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=85',
    tags: ['heels', 'women', 'footwear'],
    isFeatured: true,
  },
  {
    name: 'Classic Everyday Boots',
    slug: 'classic-everyday-boots',
    sku: 'MAI-FOOT-006',
    categorySlug: 'footwear',
    description: 'A timeless boot silhouette designed for versatile seasonal styling.',
    shortDescription: 'A modern wardrobe essential.',
    price: 4999,
    salePrice: 3899,
    stock: 15,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=85',
    tags: ['boots', 'footwear', 'premium'],
  },
  {
    name: 'Minimal Slip-On Sneakers',
    slug: 'minimal-slip-on-sneakers',
    sku: 'MAI-FOOT-007',
    categorySlug: 'footwear',
    description: 'Minimal slip-on sneakers made for effortless everyday dressing and comfortable casual styling.',
    shortDescription: 'Effortless everyday footwear.',
    price: 2999,
    salePrice: 2299,
    stock: 28,
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=85',
    tags: ['slip-on', 'sneakers', 'footwear'],
  },
];

// ==========================================
// VARIANT CONFIGURATION
// ==========================================

const variantOptions = {
  'mens-clothing': {
    colors: [
      { name: 'Black', code: '#171717' },
      { name: 'White', code: '#FFFFFF' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
  },

  'womens-clothing': {
    colors: [
      { name: 'Black', code: '#171717' },
      { name: 'Beige', code: '#D8C3A5' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
  },

  accessories: {
    colors: [
      { name: 'Black', code: '#171717' },
      { name: 'Brown', code: '#795548' },
    ],
    sizes: ['One Size'],
  },

  footwear: {
    colors: [
      { name: 'White', code: '#FFFFFF' },
      { name: 'Black', code: '#171717' },
    ],
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
  },
};

// Additional demo gallery images.
// Replace these with actual color-specific product photos.

const extraImages = {
  'mens-clothing': [
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1000&q=85',
  ],

  'womens-clothing': [
    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=85',
  ],

  accessories: [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=85',
  ],

  footwear: [
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1000&q=85',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1000&q=85',
  ],
};

// ==========================================
// HELPERS
// ==========================================

function createImages(item, color, colorIndex) {
  const gallery = [
    item.image,
    ...extraImages[item.categorySlug],
  ];

  // Rotate additional demo images for different colors.
  const selectedImages = [
    gallery[0],
    gallery[1 + colorIndex],
    gallery[2 + colorIndex],
  ];

  return [...new Set(selectedImages)].map((url, index) => ({
    url,
    publicId: '',
    alt: `${item.name} - ${color.name} - Image ${index + 1}`,
  }));
}

function distributeStock(totalStock, variantCount) {
  const baseStock = Math.floor(totalStock / variantCount);
  const remainder = totalStock % variantCount;

  return Array.from(
    { length: variantCount },
    (_, index) => baseStock + (index < remainder ? 1 : 0)
  );
}

function generateVariants(item) {
  const config = variantOptions[item.categorySlug];

  if (!config) {
    throw new Error(`Variant configuration missing: ${item.categorySlug}`);
  }

  const combinations = [];

  config.colors.forEach((color, colorIndex) => {
    const images = createImages(item, color, colorIndex);

    config.sizes.forEach((size) => {
      combinations.push({
        color,
        size,
        images,
      });
    });
  });

  const stockDistribution = distributeStock(
    item.stock,
    combinations.length
  );

  return combinations.map((combination, index) => {
    const colorCode = combination.color.name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');

    const sizeCode = combination.size
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');

    return {
      color: combination.color.name,
      colorCode: combination.color.code,
      size: combination.size,

      sku: `${item.sku}-${colorCode}-${sizeCode}`,

      price: item.price,
      salePrice: item.salePrice,

      stock: stockDistribution[index],

      images: combination.images,
    };
  });
}

// ==========================================
// MAIN SEED FUNCTION
// ==========================================

async function seedProducts() {
  try {
    await connectDB();

    console.log('\nStarting MAISON product seeding...\n');

    // Create categories if they don't exist.
    const categoryMap = {};

    for (const categoryData of categories) {
      const category = await Category.findOneAndUpdate(
        { slug: categoryData.slug },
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
    let variantsAdded = 0;
    let imagesAdded = 0;

    for (const item of products) {
      const categoryId = categoryMap[item.categorySlug];

      if (!categoryId) {
        throw new Error(`Category missing for ${item.name}`);
      }

      const generatedVariants = generateVariants(item);

      const productData = {
        name: item.name,
        slug: item.slug,
        sku: item.sku,

        description: item.description,
        shortDescription: item.shortDescription || '',

        category: categoryId,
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

        variants: generatedVariants,

        tags: item.tags || [],

        isFeatured: item.isFeatured || false,
        isActive: true,
        status: 'active',
      };

      // Find existing product using its unique SKU.
      let existingProduct = await Product.findOne({
        sku: item.sku,
      });

      // New product.
      if (!existingProduct) {
        await Product.create(productData);

        inserted++;

        console.log(`Added: ${item.name}`);
        console.log(`  Variants: ${generatedVariants.length}`);

        continue;
      }

      alreadyExists++;

      let changed = false;

      // Add variants only when existing product has none.
      if (
        !Array.isArray(existingProduct.variants) ||
        existingProduct.variants.length === 0
      ) {
        existingProduct.variants = generatedVariants;

        // Preserve existing product stock.
        // Variant stock distribution equals this value.
        existingProduct.stock = item.stock;

        variantsAdded += generatedVariants.length;

        changed = true;

        console.log(`Variants added: ${item.name}`);
      } else {
        // Add images only to existing variants with empty galleries.
        for (const existingVariant of existingProduct.variants) {
          const matchingVariant = generatedVariants.find(
            (variant) =>
              variant.color?.toLowerCase() ===
                existingVariant.color?.toLowerCase() &&
              variant.size?.toLowerCase() ===
                existingVariant.size?.toLowerCase()
          );

          if (!matchingVariant) {
            continue;
          }

          if (
            !Array.isArray(existingVariant.images) ||
            existingVariant.images.length === 0
          ) {
            existingVariant.images = matchingVariant.images;

            imagesAdded += matchingVariant.images.length;

            changed = true;
          }
        }
      }

      if (changed) {
        await existingProduct.save();
      } else {
        console.log(`Already configured: ${item.name}`);
      }
    }

    console.log('\n========== MAISON SEED SUMMARY ==========');
    console.log(`Products in seed: ${products.length}`);
    console.log(`New products added: ${inserted}`);
    console.log(`Already existing: ${alreadyExists}`);
    console.log(`Variants added: ${variantsAdded}`);
    console.log(`Variant images added: ${imagesAdded}`);
    console.log('========================================\n');

  } catch (error) {
    console.error('\nSeed failed:', error);

    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
}

seedProducts();

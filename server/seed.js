require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const MenuItem = require('./models/MenuItem');
const Table = require('./models/Table');
const Coupon = require('./models/Coupon');

const seedData = async () => {
  await connectDB();

  await MenuItem.deleteMany();
  await Table.deleteMany();
  await Coupon.deleteMany();

  // Create Add-ons & Drinks first so we can link them as Upsells
  const fries = await MenuItem.create({
    name: 'Truffle Parmesan Fries',
    description: 'Crispy golden hand-cut fries tossed in truffle oil and aged parmesan.',
    price: 220,
    category: 'Add-ons',
    image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    spiceOrSweetLevel: 'Mild',
    isUpsellItem: true,
  });

  const cola = await MenuItem.create({
    name: 'Chilled Craft Cola',
    description: 'Ice-cold artisanal cola served with fresh lime wedge.',
    price: 120,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    spiceOrSweetLevel: 'Sweet',
    isUpsellItem: true,
  });

  const mintLemonade = await MenuItem.create({
    name: 'Fresh Mint Lime Cooler',
    description: 'Crushed garden mint, fresh lime juice, and sparkling soda.',
    price: 160,
    category: 'Drinks',
    image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80',
    inStock: true,
    spiceOrSweetLevel: 'Sweet',
    isUpsellItem: true,
  });

  // Create Mains with Smart Upsells linked
  await MenuItem.create([
    {
      name: 'Smoky Naga Beef Smash Burger',
      description: 'Double smashed Angus beef patties, aged cheddar, caramelized onions, and fiery Naga chili aioli.',
      price: 550,
      category: 'Burgers & Mains',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
      inStock: true,
      spiceOrSweetLevel: 'Extra Spicy',
      suggestedUpsells: [fries._id, cola._id, mintLemonade._id],
    },
    {
      name: 'Crispy Honey Mustard Chicken Burger',
      description: 'Buttermilk fried chicken thigh, brioche bun, coleslaw, and tangy honey mustard glaze.',
      price: 460,
      category: 'Burgers & Mains',
      image: 'https://images.unsplash.com/photo-1615297928064-24977384d0da?auto=format&fit=crop&w=800&q=80',
      inStock: true,
      spiceOrSweetLevel: 'Mild',
      suggestedUpsells: [fries._id, mintLemonade._id],
    },
    {
      name: 'Peri-Peri Grilled Chicken Platter',
      description: 'Half flame-grilled peri-peri chicken served with herb rice and grilled veggies.',
      price: 680,
      category: 'Burgers & Mains',
      image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=800&q=80',
      inStock: true,
      spiceOrSweetLevel: 'Hot',
      suggestedUpsells: [mintLemonade._id, cola._id],
    },
    {
      name: 'Dynamite Buffalo Wings (8 pcs)',
      description: 'Crispy chicken wings glazed in spicy buffalo sauce with blue cheese dip.',
      price: 390,
      category: 'Starters',
      image: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=800&q=80',
      inStock: true,
      spiceOrSweetLevel: 'Hot',
      suggestedUpsells: [cola._id],
    },
    {
      name: 'Molten Belgian Chocolate Lava Cake',
      description: 'Warm dark chocolate cake with a gooey center and vanilla bean ice cream.',
      price: 340,
      category: 'Desserts',
      image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=800&q=80',
      inStock: true,
      spiceOrSweetLevel: 'Sweet',
    },
  ]);

  // Create 6 Tables
  await Table.create([
    { tableNumber: 1, capacity: 2 },
    { tableNumber: 2, capacity: 4 },
    { tableNumber: 3, capacity: 4 },
    { tableNumber: 4, capacity: 6 },
    { tableNumber: 5, capacity: 2 },
    { tableNumber: 6, capacity: 8 },
  ]);

  // Create a welcome promo code
  await Coupon.create({
    code: 'WELCOME10',
    discountPercent: 10,
    isUsed: false,
  });

  console.log('Database seeded successfully!');
  process.exit();
};

seedData();
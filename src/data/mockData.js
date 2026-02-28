// mockData placeholder
export const mockData = {};
// src/data/mockData.js

export const products = [
  // Fruits Category (6 products)
  {
    id: 1,
    name: 'Fresh Organic Apples',
    price: 2.99,
    image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6',
    category: 'fruits',
    rating: 4.5,
    discount: 10,
    description: 'Sweet and juicy organic apples, perfect for snacking or baking.'
  },
  {
    id: 7,
    name: 'Avocados',
    price: 6.99,
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578',
    category: 'fruits',
    rating: 4.4,
    description: 'Ripe and ready-to-eat avocados, perfect for guacamole or toast.'
  },
  {
    id: 9,
    name: 'Organic Bananas',
    price: 1.99,
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e',
    category: 'fruits',
    rating: 4.6,
    description: 'Sweet and nutritious organic bananas, perfect for smoothies or snacking.'
  },
  {
    id: 10,
    name: 'Fresh Strawberries',
    price: 3.99,
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6',
    category: 'fruits',
    rating: 4.7,
    discount: 5,
    description: 'Juicy and sweet strawberries, freshly picked from local farms.'
  },
  {
    id: 11,
    name: 'Juicy Oranges',
    price: 2.49,
    image: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12',
    category: 'fruits',
    rating: 4.3,
    description: 'Sweet and tangy oranges, rich in vitamin C and perfect for juicing.'
  },
  {
    id: 12,
    name: 'Seasonal Mangoes',
    price: 7.99,
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078',
    category: 'fruits',
    rating: 4.9,
    discount: 8,
    description: 'Sweet and aromatic mangoes, perfect for desserts or eating fresh.'
  },

  // Vegetables Category (6 products)
  {
    id: 4,
    name: 'Fresh Spinach',
    price: 1.99,
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb',
    category: 'vegetables',
    rating: 4.3,
    discount: 15,
    description: 'Fresh organic spinach, washed and ready to use.'
  },
  {
    id: 13,
    name: 'Organic Tomatoes',
    price: 2.49,
    image: 'https://images.unsplash.com/photo-1582284540020-8acbe03f4924',
    category: 'vegetables',
    rating: 4.5,
    description: 'Vine-ripened organic tomatoes, perfect for salads and cooking.'
  },
  {
    id: 14,
    name: 'Fresh Carrots',
    price: 1.79,
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37',
    category: 'vegetables',
    rating: 4.4,
    description: 'Crunchy and sweet carrots, great for snacking or cooking.'
  },
  {
    id: 15,
    name: 'Bell Peppers Mix',
    price: 3.99,
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83',
    category: 'vegetables',
    rating: 4.6,
    discount: 10,
    description: 'Colorful mix of red, yellow, and green bell peppers, perfect for stir-fries.'
  },
  {
    id: 16,
    name: 'Fresh Broccoli',
    price: 2.29,
    image: 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c',
    category: 'vegetables',
    rating: 4.2,
    description: 'Nutritious and fresh broccoli, perfect for stir-fries and side dishes.'
  },
  {
    id: 17,
    name: 'Organic Potatoes',
    price: 3.49,
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655',
    category: 'vegetables',
    rating: 4.5,
    description: 'Versatile organic potatoes, perfect for roasting, mashing, or frying.'
  },

  // Dairy Category (5 products)
  {
    id: 3,
    name: 'Organic Milk',
    price: 4.99,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b',
    category: 'dairy',
    rating: 4.8,
    description: 'Farm-fresh organic milk, rich in calcium and vitamins.'
  },
  {
    id: 6,
    name: 'Free Range Eggs',
    price: 4.49,
    image: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f',
    category: 'dairy',
    rating: 4.6,
    description: 'Farm-fresh free range eggs from happy hens.'
  },
  {
    id: 18,
    name: 'Cheddar Cheese',
    price: 5.99,
    image: 'https://images.unsplash.com/photo-1618164436241-4473940d1f5c',
    category: 'dairy',
    rating: 4.7,
    description: 'Aged cheddar cheese, perfect for sandwiches and cooking.'
  },
  {
    id: 19,
    name: 'Greek Yogurt',
    price: 3.99,
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777',
    category: 'dairy',
    rating: 4.5,
    discount: 12,
    description: 'Creamy Greek yogurt, high in protein and perfect for breakfast or snacks.'
  },
  {
    id: 20,
    name: 'Fresh Butter',
    price: 4.29,
    image: 'https://images.unsplash.com/photo-1589985270958-bf087b2d8ed7',
    category: 'dairy',
    rating: 4.4,
    description: 'Creamy butter made from farm-fresh milk, perfect for cooking and baking.'
  },

  // Snacks Category (5 products)
  {
    id: 5,
    name: 'Chocolate Chip Cookies',
    price: 5.99,
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e',
    category: 'snacks',
    rating: 4.7,
    description: 'Delicious homemade chocolate chip cookies, baked fresh daily.'
  },
  {
    id: 21,
    name: 'Mixed Nuts',
    price: 7.99,
    image: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'snacks',
    rating: 4.6,
    discount: 5,
    description: 'Premium mix of almonds, cashews, and walnuts, perfect for healthy snacking.'
  },
  {
    id: 22,
    name: 'Potato Chips',
    price: 2.99,
    image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b',
    category: 'snacks',
    rating: 4.3,
    description: 'Crunchy potato chips, lightly salted and perfect for snacking.'
  },
  {
    id: 23,
    name: 'Dark Chocolate Bar',
    price: 3.99,
    image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52',
    category: 'snacks',
    rating: 4.8,
    description: 'Rich dark chocolate bar, perfect for a sweet treat or dessert.'
  },
  {
    id: 24,
    name: 'Trail Mix',
    price: 4.49,
    image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca',
    category: 'snacks',
    rating: 4.5,
    description: 'Energizing mix of dried fruits, nuts, and chocolate, perfect for on-the-go snacking.'
  },

  // Bakery Category (5 products)
  {
    id: 2,
    name: 'Whole Wheat Bread',
    price: 3.49,
    image: 'https://images.unsplash.com/photo-1598373182133-52452f7691ef',
    category: 'bakery',
    rating: 4.2,
    description: 'Freshly baked whole wheat bread, made with organic flour.'
  },
  {
    id: 25,
    name: 'Croissants',
    price: 6.99,
    image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a',
    category: 'bakery',
    rating: 4.7,
    description: 'Buttery and flaky croissants, freshly baked every morning.'
  },
  {
    id: 26,
    name: 'Multigrain Bagels',
    price: 4.99,
    image: 'https://images.unsplash.com/photo-1551106652-a5bcf4b29ab6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'bakery',
    rating: 4.4,
    discount: 10,
    description: 'Hearty multigrain bagels, perfect for breakfast or sandwiches.'
  },
  {
    id: 27,
    name: 'Cinnamon Rolls',
    price: 7.49,
    image: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'bakery',
    rating: 4.9,
    description: 'Sweet and gooey cinnamon rolls with cream cheese frosting.'
  },
  {
    id: 28,
    name: 'Sourdough Bread',
    price: 5.49,
    image: 'https://images.unsplash.com/photo-1585478264541-208e3b0e2ea3',
    category: 'bakery',
    rating: 4.6,
    description: 'Artisanal sourdough bread with a crispy crust and chewy interior.'
  },

  // Groceries Category (5 products)
  {
    id: 8,
    name: 'Organic Honey',
    price: 8.99,
    image: 'https://images.unsplash.com/photo-1587049352851-8d4e89133924',
    category: 'groceries',
    rating: 4.9,
    description: 'Pure organic honey, harvested from local beehives.'
  },
  {
    id: 29,
    name: 'Extra Virgin Olive Oil',
    price: 12.99,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5',
    category: 'groceries',
    rating: 4.8,
    description: 'Premium extra virgin olive oil, perfect for cooking and dressing.'
  },
  {
    id: 30,
    name: 'Basmati Rice',
    price: 6.99,
    image: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6',
    category: 'groceries',
    rating: 4.5,
    discount: 8,
    description: 'Aromatic basmati rice, perfect for curries and biryanis.'
  },
  {
    id: 31,
    name: 'Organic Quinoa',
    price: 7.49,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e8ac',
    category: 'groceries',
    rating: 4.6,
    description: 'Nutritious organic quinoa, a versatile and protein-rich grain.'
  },
  {
    id: 32,
    name: 'Spice Collection',
    price: 14.99,
    image: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757',
    category: 'groceries',
    rating: 4.7,
    description: 'Essential collection of premium spices for all your cooking needs.'
  }
];
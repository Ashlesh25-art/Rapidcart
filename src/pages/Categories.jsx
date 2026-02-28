import React from 'react';
import { Link } from 'react-router-dom';
import CategoryCard from '../components/product/CategoryCard';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function Categories() {
  // Complete list of categories
  const categories = [
    {
      id: 'fruits',
      name: 'Fresh Fruits',
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-red-400',
      gradientTo: 'to-pink-500',
      itemCount: '45',
      description: 'Fresh seasonal fruits picked daily',
      discount: 15
    },
    {
      id: 'vegetables',
      name: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1632&q=80',
      gradientFrom: 'from-green-400',
      gradientTo: 'to-emerald-500',
      itemCount: '60',
      description: 'Farm-fresh organic vegetables',
      discount: 10
    },
    {
      id: 'dairy',
      name: 'Dairy & Eggs',
      image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-yellow-400',
      gradientTo: 'to-orange-400',
      itemCount: '25',
      description: 'Fresh dairy products and eggs'
    },
    {
      id: 'bakery',
      name: 'Bakery',
      image: 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1632&q=80',
      gradientFrom: 'from-amber-400',
      gradientTo: 'to-orange-500',
      itemCount: '30',
      description: 'Fresh baked goods daily',
      discount: 20
    },
    {
      id: 'meat',
      name: 'Meat & Seafood',
      image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-red-500',
      gradientTo: 'to-rose-600',
      itemCount: '35',
      description: 'Premium quality meat and seafood'
    },
    {
      id: 'snacks',
      name: 'Snacks',
      image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-orange-400',
      gradientTo: 'to-red-500',
      itemCount: '80',
      description: 'Healthy and tasty snacks'
    },
    {
      id: 'beverages',
      name: 'Beverages',
      image: 'https://images.unsplash.com/photo-1596803244536-ded26d6c7f82?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1169&q=80',
      gradientFrom: 'from-blue-400',
      gradientTo: 'to-cyan-500',
      itemCount: '40',
      description: 'Refreshing drinks and beverages'
    },
    {
      id: 'household',
      name: 'Household',
      image: 'https://images.unsplash.com/photo-1626806787461-102c1a7f1c62?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1171&q=80',
      gradientFrom: 'from-purple-400',
      gradientTo: 'to-indigo-500',
      itemCount: '70',
      description: 'Essential household items'
    },
    {
      id: 'baby-care',
      name: 'Baby Care',
      image: 'https://images.unsplash.com/photo-1544842230-296b31a32a2e?ixlib=rb-4.0.3',
      gradientFrom: 'from-pink-400',
      gradientTo: 'to-purple-500',
      itemCount: '25',
      description: 'Everything for your little ones'
    },
    {
      id: 'personal-care',
      name: 'Personal Care',
      image: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?ixlib=rb-4.0.3',
      gradientFrom: 'from-cyan-400',
      gradientTo: 'to-blue-500',
      itemCount: '55',
      description: 'Health and beauty essentials'
    },
    {
      id: 'frozen',
      name: 'Frozen Foods',
      image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3',
      gradientFrom: 'from-blue-300',
      gradientTo: 'to-blue-600',
      itemCount: '35',
      description: 'Premium frozen foods'
    },
    {
      id: 'pet-care',
      name: 'Pet Care',
      image: 'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?ixlib=rb-4.0.3',
      gradientFrom: 'from-brown-400',
      gradientTo: 'to-yellow-600',
      itemCount: '20',
      description: 'Everything for your furry friends'
    }
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <Link 
          to="/" 
          className="inline-flex items-center gap-2 text-gray-600 hover:text-primary mb-4 transition-colors"
        >
          <ArrowLeftIcon className="w-5 h-5" />
          Back to Home
        </Link>
        <h1 className="text-4xl font-bold text-gray-800 mb-2">All Categories</h1>
        <p className="text-gray-600 text-lg">Browse through all our product categories</p>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((category) => (
          <CategoryCard key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}
import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import ProductCard from '../components/product/ProductCard';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function Category() {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const { allCategories, getProductsByCategory, setSelectedCategory } = useApp();
  
  const products = getProductsByCategory(categoryId);
  const category = allCategories.find(cat => cat.id === categoryId);
  
  useEffect(() => {
    // Set the selected category when the component mounts
    setSelectedCategory(categoryId);
    
    // Clear the selected category when the component unmounts
    return () => setSelectedCategory(null);
  }, [categoryId, setSelectedCategory]);
  
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-primary hover:text-primary-dark mb-6 transition-colors"
      >
        <ArrowLeftIcon className="w-5 h-5" />
        <span>Back</span>
      </button>
      
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">{category?.name || 'Category'}</h1>
        <p className="text-gray-600">{category?.description || 'Browse products in this category'}</p>
      </div>
      
      {products.length === 0 ? (
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold mb-4">No products found in this category</h2>
          <p className="text-gray-600">Try browsing other categories or check back later.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

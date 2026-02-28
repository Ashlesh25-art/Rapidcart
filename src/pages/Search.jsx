import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useApp } from '../hooks/useApp';
import ProductCard from '../components/product/ProductCard';
import { FunnelIcon, ArrowLeftIcon, SparklesIcon } from '@heroicons/react/24/outline';

export default function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const type = searchParams.get('type') || '';
  const shouldShowFilters = searchParams.get('showFilters') === 'true';
  const { setSearchQuery, filteredProducts, allProducts, allCategories } = useApp();
  const [displayProducts, setDisplayProducts] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [title, setTitle] = useState('Search Results');
  const [description, setDescription] = useState('');
  const [currentSearchQuery, setCurrentSearchQuery] = useState('');

  
  // Filter states
  const [selectedCategory, setSelectedCategory] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [showFilters, setShowFilters] = useState(false);
  
  // Auto-show filters if URL parameter is present
  useEffect(() => {
    if (shouldShowFilters) {
      setShowFilters(true);
    }
  }, [shouldShowFilters]);

  
  useEffect(() => {
    let products = [];
    
    if (type === 'all-products') {
      products = allProducts;
      setTitle('All Products');
      setDescription(`${allProducts.length} products available`);
      setSearchQuery('');
      setSearchResults(products);
    } else if (type === 'best-sellers') {
      products = allProducts.filter(product => product.rating >= 4.7);
      setTitle('Best Sellers');
      setDescription(`${products.length} top-rated products`);
      setSearchQuery('');
      setSearchResults(products);
    } else if (query && !currentSearchQuery) {
      // Handle initial search from URL
      setSearchQuery(query);
      products = filteredProducts;
      setTitle('Search Results');
      setDescription(`${filteredProducts.length} results for "${query}"`);
      setSearchResults(products);
      setCurrentSearchQuery(query);
    } else if (searchResults.length > 0) {
      products = searchResults;
    } else {
      products = [];
      setTitle('Search');
      setDescription('Search for products');
    }
    
    // Apply filters
    if (selectedCategory) {
      products = products.filter(p => p.category === selectedCategory);
    }
    
    // Apply price range filter
    if (priceRange === 'under50') {
      products = products.filter(p => p.price < 50);
    } else if (priceRange === '50-100') {
      products = products.filter(p => p.price >= 50 && p.price <= 100);
    } else if (priceRange === '100-200') {
      products = products.filter(p => p.price > 100 && p.price <= 200);
    } else if (priceRange === 'over200') {
      products = products.filter(p => p.price > 200);
    }
    
    // Apply sorting
    if (sortBy === 'price-low') {
      products = [...products].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      products = [...products].sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      products = [...products].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'name') {
      products = [...products].sort((a, b) => a.name.localeCompare(b.name));
    }
    
    setDisplayProducts(products);
    
    return () => setSearchQuery('');
  }, [query, type, setSearchQuery, filteredProducts, allProducts, selectedCategory, priceRange, sortBy]);
  
  const clearFilters = () => {
    setSelectedCategory('');
    setPriceRange('all');
    setSortBy('relevance');
  };
  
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
        <div className="flex items-center space-x-2 mb-2">
          <h1 className="text-3xl font-bold">{title}</h1>
          <SparklesIcon className="w-6 h-6 text-blue-500" />
        </div>
        <p className="text-gray-600">{description}</p>
      </div>

      {/* Search Results */}
      {displayProducts.length > 0 && (
        <>
          {/* Filter Section */}
          <div className="mb-6">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg hover:border-primary transition-colors mb-4"
            >
              <FunnelIcon className="w-5 h-5" />
              <span>{showFilters ? 'Hide Filters' : 'Show Filters'}</span>
            </button>
            
            {showFilters && (
              <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Category Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-primary focus:border-primary"
                    >
                      <option value="">All Categories</option>
                      {allCategories.map(category => (
                        <option key={category.id} value={category.id}>{category.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  {/* Price Range Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
                    <select
                      value={priceRange}
                      onChange={(e) => setPriceRange(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-primary focus:border-primary"
                    >
                      <option value="all">All Prices</option>
                      <option value="under50">Under ₹50</option>
                      <option value="50-100">₹50 - ₹100</option>
                      <option value="100-200">₹100 - ₹200</option>
                      <option value="over200">Over ₹200</option>
                    </select>
                  </div>
                  
                  {/* Sort Filter */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-primary focus:border-primary"
                    >
                      <option value="relevance">AI Relevance</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Rating</option>
                      <option value="name">Name</option>
                    </select>
                  </div>
                </div>
                
                <button
                  onClick={clearFilters}
                  className="mt-4 text-primary hover:text-primary-dark font-medium"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {displayProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}

      {/* No results message */}
      {displayProducts.length === 0 && (
        <div className="text-center py-12">
          <SparklesIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
          <button
            onClick={clearFilters}
            className="text-primary hover:text-primary-dark underline"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}

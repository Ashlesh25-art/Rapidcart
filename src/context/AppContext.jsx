import { createContext, useState, useEffect } from 'react';
import { categories } from '../data/categories';
import { allProducts as productsData } from '../data/allProducts';
import { offers } from '../data/offers';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [allCategories, setAllCategories] = useState(categories);
  const [allProducts, setAllProducts] = useState(productsData);
  const [allOffers, setAllOffers] = useState(offers);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredProducts, setFilteredProducts] = useState(productsData);
  const [selectedCategory, setSelectedCategory] = useState(null);
  
  // Filter products based on search query and selected category
  useEffect(() => {
    let filtered = allProducts;
    
    if (searchQuery) {
      filtered = filtered.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory) {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }
    
    setFilteredProducts(filtered);
  }, [searchQuery, selectedCategory, allProducts]);
  
  // Get featured products
  const getFeaturedProducts = () => {
    return allProducts.filter(product => product.featured);
  };
  
  // Get products by category
  const getProductsByCategory = (categoryId) => {
    return allProducts.filter(product => product.category === categoryId);
  };
  
  const value = {
    allCategories,
    allProducts,
    allOffers,
    searchQuery,
    setSearchQuery,
    filteredProducts,
    selectedCategory,
    setSelectedCategory,
    getFeaturedProducts,
    getProductsByCategory
  };
  
  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

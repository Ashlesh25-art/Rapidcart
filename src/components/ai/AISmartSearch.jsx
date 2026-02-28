import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon, SparklesIcon, ClockIcon, XMarkIcon, LightBulbIcon } from '@heroicons/react/24/outline';
import AIRecommendationsService from '../../services/aiRecommendations';

const AISmartSearch = ({ 
  allProducts = [], 
  onSearchResults, 
  onProductSelect,
  className = "" 
}) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [smartSuggestions, setSmartSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    // Load search history on component mount
    const history = JSON.parse(localStorage.getItem('searchHistory') || '[]');
    setSearchHistory(history.slice(0, 5)); // Show last 5 searches
    
    // Generate smart suggestions based on user behavior
    generateSmartSuggestions();
  }, [allProducts]);

  useEffect(() => {
    if (query.length > 0) {
      performSmartSearch();
    } else {
      setSuggestions([]);
      setShowDropdown(searchHistory.length > 0 || smartSuggestions.length > 0);
    }
  }, [query, allProducts]);

  const generateSmartSuggestions = () => {
    const insights = AIRecommendationsService.getUserInsights();
    const suggestions = [];

    // Add trending categories
    if (insights.favoriteCategories && insights.favoriteCategories.length > 0) {
      insights.favoriteCategories.forEach(cat => {
        suggestions.push({
          type: 'category',
          text: cat.category,
          reason: 'Your favorite category',
          icon: '🔥'
        });
      });
    }

    // Add time-based suggestions
    const hour = new Date().getHours();
    const timeBasedSuggestions = getTimeBasedSuggestions(hour);
    suggestions.push(...timeBasedSuggestions);

    // Add popular items
    const popularItems = allProducts
      .filter(p => p.rating >= 4.5)
      .slice(0, 3)
      .map(p => ({
        type: 'product',
        text: p.name,
        reason: 'Highly rated',
        icon: '⭐'
      }));
    
    suggestions.push(...popularItems);

    setSmartSuggestions(suggestions.slice(0, 6));
  };

  const getTimeBasedSuggestions = (hour) => {
    if (hour >= 6 && hour < 12) {
      return [
        { type: 'category', text: 'Breakfast', reason: 'Perfect for morning', icon: '🌅' },
        { type: 'search', text: 'milk', reason: 'Morning essential', icon: '🥛' }
      ];
    } else if (hour >= 12 && hour < 17) {
      return [
        { type: 'category', text: 'Snacks', reason: 'Afternoon cravings', icon: '🍿' },
        { type: 'search', text: 'fresh juice', reason: 'Refreshing', icon: '🧃' }
      ];
    } else {
      return [
        { type: 'category', text: 'Vegetables', reason: 'Dinner prep time', icon: '🥬' },
        { type: 'search', text: 'rice', reason: 'Dinner staple', icon: '🍚' }
      ];
    }
  };

  const performSmartSearch = async () => {
    setIsSearching(true);
    
    try {
      // Get AI-enhanced search results
      const searchResults = await AIRecommendationsService.getSearchEnhancementSuggestions(
        query, 
        allProducts, 
        8
      );

      // Generate autocomplete suggestions
      const autocompleteSuggestions = generateAutocompleteSuggestions(query);
      
      setSuggestions([
        ...autocompleteSuggestions,
        ...searchResults.map(product => ({
          type: 'product',
          text: product.name,
          product: product,
          reason: product.reason,
          icon: '🛍️'
        }))
      ]);

      setShowDropdown(true);
      
      // Track search behavior
      AIRecommendationsService.trackBehavior('search', { 
        query: query,
        timestamp: new Date().toISOString(),
        resultsCount: searchResults.length
      });

    } catch (error) {
      console.error('Smart search error:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const generateAutocompleteSuggestions = (query) => {
    const queryLower = query.toLowerCase();
    const suggestions = [];

    // Product name matches
    const productMatches = allProducts
      .filter(p => p.name.toLowerCase().includes(queryLower))
      .slice(0, 4)
      .map(p => ({
        type: 'autocomplete',
        text: p.name,
        product: p,
        icon: '🔍'
      }));

    // Category matches
    const categories = [...new Set(allProducts.map(p => p.category))];
    const categoryMatches = categories
      .filter(cat => cat.toLowerCase().includes(queryLower))
      .slice(0, 2)
      .map(cat => ({
        type: 'category',
        text: cat,
        icon: '📁'
      }));

    suggestions.push(...productMatches, ...categoryMatches);
    return suggestions.slice(0, 5);
  };

  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) return;

    // Update search history
    const newHistory = [
      { query: searchTerm, timestamp: new Date().toISOString() },
      ...searchHistory.filter(h => h.query !== searchTerm)
    ].slice(0, 10);
    
    setSearchHistory(newHistory);
    localStorage.setItem('searchHistory', JSON.stringify(newHistory));

    // Perform search
    const results = allProducts.filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    onSearchResults?.(results, searchTerm);
    setQuery(searchTerm);
    setShowDropdown(false);
    setSelectedIndex(-1);
  };

  const handleSuggestionClick = (suggestion) => {
    if (suggestion.type === 'product' && suggestion.product) {
      onProductSelect?.(suggestion.product);
      AIRecommendationsService.trackBehavior('view_product', suggestion.product);
    } else {
      handleSearch(suggestion.text);
    }
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) return;

    const allSuggestions = [
      ...(!query ? searchHistory.map(h => ({ ...h, type: 'history' })) : []),
      ...(!query ? smartSuggestions : []),
      ...suggestions
    ];

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev < allSuggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => 
          prev > 0 ? prev - 1 : allSuggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && allSuggestions[selectedIndex]) {
          handleSuggestionClick(allSuggestions[selectedIndex]);
        } else {
          handleSearch(query);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const clearSearch = () => {
    setQuery('');
    setSuggestions([]);
    setShowDropdown(false);
    setSelectedIndex(-1);
    onSearchResults?.([], '');
    searchInputRef.current?.focus();
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  // Handle clicks outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target) &&
          !searchInputRef.current.contains(event.target)) {
        setShowDropdown(false);
        setSelectedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allDropdownSuggestions = [
    ...(!query ? searchHistory.map(h => ({ ...h, type: 'history', text: h.query, icon: '🕐' })) : []),
    ...(!query ? smartSuggestions : []),
    ...suggestions
  ];

  return (
    <div className={`relative w-full max-w-2xl mx-auto ${className}`}>
      {/* Search Input */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
          {isSearching ? (
            <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-500 border-t-transparent"></div>
          ) : (
            <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
          )}
        </div>
        
        <input
          ref={searchInputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder="Search products with AI assistance..."
          className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
        />
        
        {query && (
          <button
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <XMarkIcon className="h-5 w-5 text-gray-400 hover:text-gray-600" />
          </button>
        )}

        {/* AI Indicator */}
        <div className="absolute -top-2 -right-2">
          <div className="flex items-center space-x-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-medium px-2 py-1 rounded-full shadow-lg">
            <SparklesIcon className="w-3 h-3" />
            <span>AI</span>
          </div>
        </div>
      </div>

      {/* Dropdown with suggestions */}
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 max-h-96 overflow-y-auto"
        >
          {allDropdownSuggestions.length > 0 ? (
            <div className="py-2">
              {/* Search History Section */}
              {!query && searchHistory.length > 0 && (
                <div>
                  <div className="flex items-center justify-between px-4 py-2 text-xs text-gray-500 border-b">
                    <span>Recent Searches</span>
                    <button 
                      onClick={clearHistory}
                      className="text-blue-600 hover:text-blue-700"
                    >
                      Clear
                    </button>
                  </div>
                  {searchHistory.slice(0, 5).map((item, index) => (
                    <button
                      key={`history-${index}`}
                      onClick={() => handleSuggestionClick(item)}
                      className={`w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-3 ${
                        selectedIndex === index ? 'bg-blue-50' : ''
                      }`}
                    >
                      <ClockIcon className="w-4 h-4 text-gray-400" />
                      <span className="text-sm text-gray-700">{item.query}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* Smart Suggestions Section */}
              {!query && smartSuggestions.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-xs text-gray-500 border-b flex items-center space-x-1">
                    <LightBulbIcon className="w-3 h-3" />
                    <span>Smart Suggestions</span>
                  </div>
                  {smartSuggestions.map((item, index) => (
                    <button
                      key={`smart-${index}`}
                      onClick={() => handleSuggestionClick(item)}
                      className={`w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center justify-between ${
                        selectedIndex === (searchHistory.length + index) ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span>{item.icon}</span>
                        <div>
                          <div className="text-sm text-gray-700">{item.text}</div>
                          <div className="text-xs text-gray-500">{item.reason}</div>
                        </div>
                      </div>
                      <SparklesIcon className="w-4 h-4 text-blue-400" />
                    </button>
                  ))}
                </div>
              )}

              {/* Search Results Section */}
              {query && suggestions.length > 0 && (
                <div>
                  {suggestions.map((item, index) => (
                    <button
                      key={`suggestion-${index}`}
                      onClick={() => handleSuggestionClick(item)}
                      className={`w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center justify-between ${
                        selectedIndex === ((!query ? searchHistory.length + smartSuggestions.length : 0) + index) ? 'bg-blue-50' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <span>{item.icon}</span>
                        <div>
                          <div className="text-sm text-gray-700">{item.text}</div>
                          {item.reason && (
                            <div className="text-xs text-gray-500">{item.reason}</div>
                          )}
                        </div>
                      </div>
                      {item.product && (
                        <div className="text-xs text-green-600 font-medium">
                          ₹{item.product.price}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="px-4 py-8 text-center text-gray-500">
              <MagnifyingGlassIcon className="w-8 h-8 mx-auto mb-2 text-gray-300" />
              <p className="text-sm">No suggestions found</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AISmartSearch;
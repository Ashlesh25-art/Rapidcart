import React, { useState, useEffect } from 'react';
import { ShoppingCartIcon, SparklesIcon, PlusIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import AIRecommendationsService from '../../services/aiRecommendations';
import ProductCard from '../product/ProductCard';

const AISmartCart = ({ 
  cartItems = [], 
  allProducts = [], 
  onAddToCart, 
  onProductView,
  className = "" 
}) => {
  const [cartSuggestions, setCartSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [loading, setLoading] = useState(false);
  const [cartInsights, setCartInsights] = useState(null);

  useEffect(() => {
    if (cartItems.length > 0) {
      loadCartSuggestions();
      generateCartInsights();
    } else {
      setCartSuggestions([]);
      setCartInsights(null);
    }
  }, [cartItems, allProducts]);

  const loadCartSuggestions = async () => {
    setLoading(true);
    try {
      const suggestions = await AIRecommendationsService.getSmartSuggestions(
        { 
          type: 'cart_completion',
          cartItems: cartItems 
        },
        allProducts,
        6
      );
      setCartSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to load cart suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCartInsights = () => {
    const categories = [...new Set(cartItems.map(item => item.category))];
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalValue = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const avgItemPrice = totalValue / totalItems;

    // Calculate nutrition insights
    const nutritionScore = calculateNutritionScore(cartItems);
    const missingCategories = findMissingCategories(categories);
    const dealAlert = findDeals(cartItems, allProducts);

    setCartInsights({
      categories: categories.length,
      totalItems,
      totalValue,
      avgItemPrice,
      nutritionScore,
      missingCategories,
      dealAlert
    });
  };

  const calculateNutritionScore = (items) => {
    const healthyCategories = ['Fruits', 'Vegetables', 'Dairy'];
    const healthyItems = items.filter(item => 
      healthyCategories.includes(item.category)
    ).length;
    
    return Math.min((healthyItems / items.length) * 100, 100);
  };

  const findMissingCategories = (currentCategories) => {
    const essentialCategories = ['Vegetables', 'Fruits', 'Dairy', 'Grains'];
    return essentialCategories.filter(cat => !currentCategories.includes(cat));
  };

  const findDeals = (cartItems, allProducts) => {
    const deals = allProducts.filter(product => 
      product.originalPrice > product.price &&
      !cartItems.find(item => item.id === product.id)
    );
    
    return deals.length > 0 ? deals[0] : null;
  };

  const handleAddSuggestion = (product) => {
    onAddToCart?.(product);
    
    // Track AI suggestion acceptance
    AIRecommendationsService.trackBehavior('ai_suggestion_accepted', {
      productId: product.id,
      suggestionType: 'cart_completion',
      cartSize: cartItems.length,
      timestamp: new Date().toISOString()
    });
  };

  const getSuggestionReason = (suggestion) => {
    if (suggestion.reason) return suggestion.reason;
    
    const cartCategories = cartItems.map(item => item.category);
    if (!cartCategories.includes(suggestion.category)) {
      return `Complete your ${suggestion.category} needs`;
    }
    
    return 'Frequently bought together';
  };

  const getNutritionScoreColor = (score) => {
    if (score >= 70) return 'text-green-600 bg-green-100';
    if (score >= 40) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  if (cartItems.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
        <div className="text-center py-8">
          <ShoppingCartIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Start Building Your Smart Cart</h3>
          <p className="text-gray-600">Add items to get AI-powered suggestions and insights</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Cart Insights */}
      {cartInsights && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <SparklesIcon className="w-5 h-5 text-blue-500" />
              <span>Cart AI Insights</span>
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Basic Stats */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Cart Summary</h4>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">Items:</span>
                  <span className="text-sm font-medium">{cartInsights.totalItems}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">Categories:</span>
                  <span className="text-sm font-medium">{cartInsights.categories}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs text-gray-600">Total:</span>
                  <span className="text-sm font-medium">₹{cartInsights.totalValue.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Nutrition Score */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Nutrition Score</h4>
              <div className="flex items-center space-x-2">
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${getNutritionScoreColor(cartInsights.nutritionScore)}`}>
                  {cartInsights.nutritionScore.toFixed(0)}%
                </div>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full"
                    style={{ width: `${cartInsights.nutritionScore}%` }}
                  ></div>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-1">
                {cartInsights.nutritionScore >= 70 ? 'Great balance!' : 
                 cartInsights.nutritionScore >= 40 ? 'Add more healthy items' : 
                 'Consider more fruits & vegetables'}
              </p>
            </div>

            {/* Deal Alert */}
            <div className="bg-white rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Smart Alert</h4>
              {cartInsights.dealAlert ? (
                <div>
                  <div className="text-xs text-orange-600 font-medium">🔥 Deal Available</div>
                  <div className="text-xs text-gray-600">{cartInsights.dealAlert.name}</div>
                  <div className="text-xs text-green-600">
                    Save ₹{(cartInsights.dealAlert.originalPrice - cartInsights.dealAlert.price).toFixed(2)}
                  </div>
                </div>
              ) : (
                <div className="text-xs text-gray-600">No deals available</div>
              )}
            </div>
          </div>

          {/* Missing Categories Alert */}
          {cartInsights.missingCategories.length > 0 && (
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <span className="text-yellow-600">💡</span>
                <span className="text-sm text-yellow-800">
                  Consider adding: {cartInsights.missingCategories.join(', ')}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI Suggestions */}
      {showSuggestions && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <SparklesIcon className="w-5 h-5 text-blue-500" />
              <h3 className="text-lg font-semibold text-gray-900">Complete Your Cart</h3>
              {cartSuggestions.length > 0 && (
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  {cartSuggestions.length} suggestions
                </span>
              )}
            </div>
            
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-gray-400 hover:text-gray-600 text-sm"
            >
              Hide
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent"></div>
              <span className="ml-2 text-gray-600">Loading AI suggestions...</span>
            </div>
          ) : cartSuggestions.length > 0 ? (
            <div className="space-y-4">
              {cartSuggestions.slice(0, 3).map((suggestion) => (
                <div key={suggestion.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <img
                      src={suggestion.image || '/api/placeholder/60/60'}
                      alt={suggestion.name}
                      className="w-12 h-12 object-cover rounded-lg"
                    />
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{suggestion.name}</h4>
                      <p className="text-xs text-gray-600">{getSuggestionReason(suggestion)}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className="text-sm font-semibold text-green-600">₹{suggestion.price}</span>
                        {suggestion.originalPrice > suggestion.price && (
                          <span className="text-xs text-gray-500 line-through">₹{suggestion.originalPrice}</span>
                        )}
                        <div className="flex items-center">
                          <span className="text-xs text-yellow-500">★</span>
                          <span className="text-xs text-gray-600 ml-1">{suggestion.rating}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => handleAddSuggestion(suggestion)}
                    className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                  >
                    <PlusIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {cartSuggestions.length > 3 && (
                <button
                  onClick={() => {
                    // Could show a modal with all suggestions
                    console.log('Show all suggestions');
                  }}
                  className="w-full p-3 border-2 border-dashed border-gray-200 rounded-lg text-center text-gray-600 hover:border-blue-300 hover:text-blue-600 transition-colors"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-sm">View {cartSuggestions.length - 3} more suggestions</span>
                    <ChevronRightIcon className="w-4 h-4" />
                  </div>
                </button>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <SparklesIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-600">No additional suggestions right now</p>
            </div>
          )}

          {/* AI Learning Message */}
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 text-center">
              🤖 AI learns from your preferences to suggest better items
            </p>
          </div>
        </div>
      )}

      {/* Suggestion Toggle */}
      {!showSuggestions && (
        <button
          onClick={() => setShowSuggestions(true)}
          className="w-full p-4 bg-blue-50 hover:bg-blue-100 rounded-lg border-2 border-dashed border-blue-200 text-blue-600 transition-colors"
        >
          <div className="flex items-center justify-center space-x-2">
            <SparklesIcon className="w-5 h-5" />
            <span className="text-sm font-medium">Show AI Cart Suggestions</span>
          </div>
        </button>
      )}
    </div>
  );
};

export default AISmartCart;
import React, { useState, useEffect } from 'react';
import AIRecommendationsService from '../../services/aiRecommendations';
import ProductCard from '../product/ProductCard';
import LoadingSpinner from '../common/LoadingSpinner';
import { ChevronRightIcon, SparklesIcon, ArrowTrendingUpIcon, ClockIcon } from '@heroicons/react/24/outline';

const AIRecommendations = ({ 
  allProducts = [], 
  context = { type: 'personalized' },
  title = "Recommended for You",
  maxItems = 6,
  showInsights = false,
  className = ""
}) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userInsights, setUserInsights] = useState(null);
  const [recommendationType, setRecommendationType] = useState('personalized');
  const [error, setError] = useState(null);

  useEffect(() => {
    loadRecommendations();
    if (showInsights) {
      setUserInsights(AIRecommendationsService.getUserInsights());
    }
  }, [allProducts, context, recommendationType, maxItems]);

  const loadRecommendations = async () => {
    try {
      setLoading(true);
      setError(null);

      let recs = [];

      switch (recommendationType) {
        case 'personalized':
          recs = await AIRecommendationsService.getPersonalizedRecommendations(allProducts, maxItems);
          break;
        case 'smart_suggestions':
          recs = await AIRecommendationsService.getSmartSuggestions(context, allProducts, maxItems);
          break;
        case 'time_based':
          recs = await AIRecommendationsService.getSmartSuggestions({ type: 'time_based' }, allProducts, maxItems);
          break;
        default:
          recs = await AIRecommendationsService.getPersonalizedRecommendations(allProducts, maxItems);
      }

      setRecommendations(recs);
    } catch (err) {
      console.error('Failed to load recommendations:', err);
      setError('Failed to load recommendations');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleProductView = (product) => {
    AIRecommendationsService.trackBehavior('view_product', {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      rating: product.rating
    });
  };

  const handleProductPurchase = (product) => {
    AIRecommendationsService.trackBehavior('purchase', {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      rating: product.rating
    });
  };

  const getRecommendationTypeIcon = () => {
    switch (recommendationType) {
      case 'personalized':
        return <SparklesIcon className="w-5 h-5 text-blue-500" />;
      case 'smart_suggestions':
        return <ArrowTrendingUpIcon className="w-5 h-5 text-green-500" />;
      case 'time_based':
        return <ClockIcon className="w-5 h-5 text-orange-500" />;
      default:
        return <SparklesIcon className="w-5 h-5 text-blue-500" />;
    }
  };

  const getRecommendationTypeTitle = () => {
    switch (recommendationType) {
      case 'personalized':
        return "AI Picks for You";
      case 'smart_suggestions':
        return "Smart Suggestions";
      case 'time_based':
        return "Perfect for Now";
      default:
        return title;
    }
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
        <div className="flex items-center justify-center h-32">
          <LoadingSpinner />
          <span className="ml-2 text-gray-600">Loading AI recommendations...</span>
        </div>
      </div>
    );
  }

  if (error || recommendations.length === 0) {
    return (
      <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
        <div className="text-center py-8">
          <SparklesIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            {error || "Start shopping to get personalized recommendations!"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          {getRecommendationTypeIcon()}
          <h2 className="text-xl font-bold text-gray-800">
            {getRecommendationTypeTitle()}
          </h2>
          {recommendations.length > 0 && (
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
              {recommendations.length} items
            </span>
          )}
        </div>

        {/* Recommendation Type Selector */}
        <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setRecommendationType('personalized')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              recommendationType === 'personalized'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            AI Picks
          </button>
          <button
            onClick={() => setRecommendationType('smart_suggestions')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              recommendationType === 'smart_suggestions'
                ? 'bg-white text-green-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Smart
          </button>
          <button
            onClick={() => setRecommendationType('time_based')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
              recommendationType === 'time_based'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Now
          </button>
        </div>
      </div>

      {/* User Insights */}
      {showInsights && userInsights && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg">
          <h3 className="text-sm font-medium text-gray-800 mb-2">Your Shopping Insights</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="text-center">
              <div className="text-lg font-bold text-blue-600">{userInsights.totalViews}</div>
              <div className="text-xs text-gray-600">Views</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-600">
                {userInsights.favoriteCategories[0]?.category || 'N/A'}
              </div>
              <div className="text-xs text-gray-600">Top Category</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-orange-600">{userInsights.averageRating}★</div>
              <div className="text-xs text-gray-600">Avg Rating</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-purple-600">
                {Object.keys(userInsights.shoppingPatterns)[0] || 'Evening'}
              </div>
              <div className="text-xs text-gray-600">Best Time</div>
            </div>
          </div>
        </div>
      )}

      {/* Recommendations Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {recommendations.map((product, index) => (
          <div key={product.id} className="relative">
            {/* AI Badge */}
            <div className="absolute top-2 left-2 z-10">
              <div className="flex items-center space-x-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-medium px-2 py-1 rounded-full shadow-lg">
                <SparklesIcon className="w-3 h-3" />
                <span>AI</span>
                {product.recommendationScore && (
                  <span className="ml-1 opacity-75">
                    {Math.floor(parseFloat(product.recommendationScore) * 20)}%
                  </span>
                )}
              </div>
            </div>

            {/* Product Card */}
            <div className="group">
              <ProductCard
                product={product}
                onView={() => handleProductView(product)}
                onAddToCart={() => handleProductPurchase(product)}
                className="hover:shadow-lg transition-all duration-200 group-hover:scale-105"
              />
              
              {/* Recommendation Reason */}
              {product.reason && (
                <div className="mt-2 text-xs text-gray-600 italic text-center">
                  💡 {product.reason}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* View All Button */}
      {recommendations.length >= maxItems && (
        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setRecommendationType('personalized');
              // Could navigate to a full recommendations page
            }}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium text-sm group"
          >
            View All AI Recommendations
            <ChevronRightIcon className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

      {/* AI Learning Notice */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600 text-center">
          🤖 AI learns from your shopping behavior to improve recommendations
        </p>
      </div>
    </div>
  );
};

export default AIRecommendations;
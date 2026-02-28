// src/pages/ProductDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCartIcon, HeartIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { toast } from 'react-hot-toast';
import useCart from '../hooks/useCart';
import useAuth from '../hooks/useAuth';
import useUI from '../hooks/useUI';
import { useWishlist } from '../context/WishlistContext';
import { allProducts } from '../data/allProducts';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { openLoginModal } = useUI();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const productInWishlist = product ? isInWishlist(product.id) : false;

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    setTimeout(() => {
      const foundProduct = allProducts.find(p => p.id === parseInt(id));
      if (foundProduct) {
        // Convert price to rupees if needed
        const productWithRupees = {
          ...foundProduct,
          price: Math.round(foundProduct.price * 83), // Convert USD to INR
          originalPrice: Math.round(foundProduct.price * 83 + (foundProduct.discount || 0) * 5)
        };
        setProduct(productWithRupees);
      }
      setLoading(false);
    }, 500);
  }, [id]);

  const handleAddToCart = () => {
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }

    if (!product) return;

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: quantity
    });
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      openLoginModal();
      return;
    }

    if (!product) return;

    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist(product);
      toast.success('Added to wishlist');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-4 w-20 bg-gray-200 rounded mb-4"></div>
          <div className="h-8 w-64 bg-gray-200 rounded mb-6"></div>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="space-y-4">
              <div className="h-6 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Link to="/" className="inline-flex items-center text-primary hover:text-primary-dark mb-6">
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Home
        </Link>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h1>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
          <Link to="/" className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-8 max-w-6xl mx-auto">
        {/* Product Image with 3D effect */}
        <div className="space-y-4">
          <div className="aspect-square max-w-md mx-auto bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl overflow-hidden shadow-2xl card-3d border-2 border-gray-200 group relative">
            {/* Shimmer overlay */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 z-10 pointer-events-none">
              <div className="absolute inset-0 animate-shimmer"></div>
            </div>
            <img 
              src={product.image} 
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            {/* Discount badge with glow */}
            {product.discount && (
              <div className="absolute top-4 right-4 bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-full font-bold shadow-lg animate-pulse-glow z-20">
                {product.discount}% OFF
              </div>
            )}
          </div>
        </div>

        {/* Product Info with enhanced styling */}
        <div className="space-y-6">
          <div className="animate-slide-up">
            <h1 className="text-4xl font-black text-gray-900 mb-2 drop-shadow-sm">{product.name}</h1>
            <p className="text-gray-600 capitalize font-medium">{product.category} • {product.variants?.[0] || 'Available in multiple sizes'}</p>
          </div>

          {/* Rating with enhanced stars */}
          <div className="flex items-center space-x-2 animate-slide-up stagger-1">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={`h-6 w-6 ${i < Math.floor(product.rating) ? 'text-yellow-400 drop-shadow-lg' : 'text-gray-300'} transition-all hover:scale-125`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-gray-600">({product.reviews} reviews)</span>
          </div>

          {/* Price with enhanced styling */}
          <div className="flex items-center space-x-3 animate-slide-up stagger-2">
            <span className="text-4xl font-black text-orange-600">₹{Math.round(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-xl text-gray-500 line-through font-bold">₹{Math.round(product.originalPrice)}</span>
            )}
            {product.originalPrice > product.price && (
              <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1.5 rounded-full text-sm font-bold shadow-lg">
                {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
              </span>
            )}
          </div>

          {/* Description with glass effect */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-2xl border border-gray-200 shadow-md animate-slide-up stagger-3">
            <h3 className="font-bold text-gray-900 mb-2 text-lg">Description</h3>
            <p className="text-gray-600 leading-relaxed">{product.description}</p>
          </div>

          {/* Quantity Selector with enhanced design */}
          <div className="flex items-center space-x-4 animate-slide-up stagger-4">
            <span className="font-bold text-gray-900">Quantity:</span>
            <div className="flex items-center border-2 border-orange-200 rounded-xl overflow-hidden shadow-md bg-white">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2 hover:bg-orange-50 text-orange-600 font-bold transition-all hover:scale-110"
              >
                -
              </button>
              <span className="px-6 py-2 border-x-2 border-orange-200 font-bold text-lg">{quantity}</span>
              <button 
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2 hover:bg-orange-50 text-orange-600 font-bold transition-all hover:scale-110"
              >
                +
              </button>
            </div>
          </div>

          {/* Action Buttons with enhanced effects */}
          <div className="flex space-x-4 animate-slide-up stagger-5">
            <button
              onClick={handleAddToCart}
              disabled={!product.inStock}
              className="flex-1 bg-gradient-to-r from-orange-500 to-pink-500 text-white py-4 px-6 rounded-2xl font-bold hover:shadow-2xl disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transition-all transform hover:scale-105 animate-pulse-glow"
            >
              <ShoppingCartIcon className="h-6 w-6" />
              <span className="text-lg">{product.inStock ? 'Add to Cart' : 'Out of Stock'}</span>
            </button>
            
            <button
              onClick={handleWishlistToggle}
              className="p-4 border-2 border-orange-300 rounded-2xl hover:bg-orange-50 flex items-center justify-center transition-all transform hover:scale-110 shadow-md hover:shadow-xl"
            >
              {productInWishlist ? (
                <HeartIconSolid className="h-7 w-7 text-red-500 animate-pulse" />
              ) : (
                <HeartIcon className="h-7 w-7 text-orange-600" />
              )}
            </button>
          </div>

          {/* Stock Status with glow effect */}
          {product.inStock && (
            <div className="flex items-center text-green-600 bg-green-50 px-4 py-3 rounded-xl border-2 border-green-200 shadow-md animate-slide-up stagger-6">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3 animate-pulse shadow-lg"></div>
              <span className="font-bold">In Stock - Ready to Ship!</span>
            </div>
          )}
        </div>
      </div>

      {/* Recommended Products */}
      {product.relatedProducts && product.relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">You might also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {allProducts
              .filter(p => product.relatedProducts.includes(p.id))
              .slice(0, 4)
              .map(relatedProduct => (
                <Link 
                  key={relatedProduct.id} 
                  to={`/product/${relatedProduct.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 border"
                >
                  <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
                    <img 
                      src={relatedProduct.image} 
                      alt={relatedProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h3 className="font-medium text-gray-900 text-sm mb-1 line-clamp-2">{relatedProduct.name}</h3>
                  <p className="text-primary font-bold">₹{Math.round(relatedProduct.price * 83)}</p>
                </Link>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
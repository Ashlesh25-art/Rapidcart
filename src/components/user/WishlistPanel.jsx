import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../hooks/useCart';
import { HeartIcon, ShoppingCartIcon } from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

export default function WishlistPanel() {
  const { wishlist, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleAddToCart = (item) => {
    addToCart(item);
    toast.success(`${item.name} added to cart!`);
  };

  const handleRemoveFromWishlist = (id) => {
    removeFromWishlist(id);
    toast.success('Item removed from wishlist');
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">My Wishlist</h2>
      
      {wishlist.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HeartIcon className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-xl font-medium mb-2 text-gray-900">Your wishlist is empty</h3>
          <p className="text-gray-600 mb-4">Save items you like for later by clicking the heart icon on products.</p>
          <Link to="/" className="inline-flex items-center bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-2 rounded-lg transition-all duration-200 shadow-sm">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map(item => (
            <div key={item.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-200">
              <div className="relative">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-48 object-cover"
                />
                <button 
                  onClick={() => handleRemoveFromWishlist(item.id)}
                  className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-sm hover:bg-white transition-all duration-200"
                >
                  <HeartIcon className="h-5 w-5 text-red-500" />
                </button>
              </div>
              
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.category}</p>
                  </div>
                  <p className="font-bold text-green-600">${item.price}</p>
                </div>
                
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded-md">In Stock</span>
                  <Link 
                    to={`/product/${item.id}`} 
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    View Details →
                  </Link>
                </div>
                
                <button 
                  onClick={() => handleAddToCart(item)}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-2.5 rounded-lg transition-all duration-200 shadow-sm flex items-center justify-center space-x-2"
                >
                  <ShoppingCartIcon className="h-5 w-5" />
                  <span className="font-medium">Add to Cart</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
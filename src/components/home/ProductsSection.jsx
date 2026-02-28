import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCartIcon, HeartIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { toast } from 'react-hot-toast';
import useCart from '../../hooks/useCart';
import { useWishlist } from '../../context/WishlistContext';
import useAuth from '../../hooks/useAuth';
import useUI from '../../hooks/useUI';
import { allProducts } from '../../data/allProducts';

export default function ProductsSection() {
  // Use shared products data
  const [products] = useState(allProducts);
  // Import useCart hook
  const { addItem } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const { user } = useAuth();
  const { openLoginModal } = useUI();

  // Force recompile trigger
  console.log('ProductsSection V2 - NEW DESIGN LOADED');

  const handleAddToCart = (product) => {
    if (!user) {
      toast.error('Please login to add items to cart');
      openLoginModal();
      return;
    }
    
    addItem({
      id: product.id,
      name: product.name,
      price: product.price, // Already in rupees
      image: product.image,
      quantity: 1
    });
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlistToggle = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error('Please login to add items to wishlist');
      openLoginModal();
      return;
    }
    
    if (isInWishlist(product.id)) {
      removeFromWishlist(product.id);
      toast.success('Removed from wishlist');
    } else {
      addToWishlist(product);
      toast.success('Added to wishlist!');
    }
  };

  // Group products by category
  const productsByCategory = products.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {});

  // Categories to display on home page
  const categoriesToShow = ['fruits', 'vegetables', 'dairy', 'snacks', 'bakery'];
  
  return (
    <div className="bg-gradient-to-b from-gray-50 to-white -mx-4 px-4 py-8">
      {/* Best Sellers Section */}
      <section className="mb-12 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 p-3 rounded-xl shadow-md">
              <span className="text-3xl">🏆</span>
            </div>
            <div>
              <h2 className="text-3xl font-black text-gray-900">Best Sellers</h2>
              <p className="text-sm text-gray-700 font-medium">Top rated products for you</p>
            </div>
          </div>
          <Link 
            to="/search?type=best-sellers" 
            className="bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-xl font-medium flex items-center group shadow-md transition-all hover:shadow-lg"
          >
            View All
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.filter(product => product.rating >= 4.7).slice(0, 8).map((product) => (
            <div key={product.id} className="group bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary">
              <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                <Link to={`/product/${product.id}`} className="block h-full">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover transition-transform group-hover:scale-125 duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </Link>
                
                {/* Wishlist Button */}
                <button
                  onClick={(e) => handleWishlistToggle(product, e)}
                  className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:bg-white transition-all duration-200"
                  aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  {isInWishlist(product.id) ? (
                    <HeartSolidIcon className="h-5 w-5 text-red-500" />
                  ) : (
                    <HeartIcon className="h-5 w-5 text-gray-600 hover:text-red-500" />
                  )}
                </button>

                {product.discount && (
                  <div className="absolute top-2 left-2 bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                    {product.discount}% OFF
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-white">
                <Link to={`/product/${product.id}`} className="block">
                  <h3 className="font-bold text-gray-900 mb-2 hover:text-primary transition-colors line-clamp-2 min-h-[3rem]">{product.name}</h3>
                </Link>
                <div className="flex justify-between items-center mb-3">
                  <p className="text-primary font-black text-xl">
                    ₹{Math.round(product.price)}
                    {product.discount && (
                      <span className="text-gray-400 text-xs line-through ml-1 block">
                        ₹{Math.round(product.price * (1 + product.discount/100))}
                      </span>
                    )}
                  </p>
                  <div className="flex items-center bg-gradient-to-r from-yellow-400 to-orange-400 px-2.5 py-1 rounded-full shadow-sm">
                    <span className="text-white font-bold">★</span>
                    <span className="text-xs text-white ml-1 font-bold">{product.rating}</span>
                  </div>
                </div>
                
                <button 
                  className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-2.5 rounded-xl font-bold hover:from-primary-dark hover:to-primary transition-all flex items-center justify-center group shadow-md hover:shadow-lg"
                  onClick={() => handleAddToCart(product)}
                >
                  <ShoppingCartIcon className="h-4 w-4 mr-2 group-hover:scale-110" />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Category Sections */}
      {categoriesToShow.map(category => {
        // Category icons mapping
        const categoryIcons = {
          fruits: '🍎',
          vegetables: '🥦',
          dairy: '🥛',
          snacks: '🍿',
          bakery: '🥐',
          groceries: '🛒'
        };
        
        // Category colors
        const categoryColors = {
          fruits: 'from-red-500 to-pink-500',
          vegetables: 'from-green-500 to-emerald-600',
          dairy: 'from-blue-500 to-cyan-500',
          snacks: 'from-purple-500 to-pink-500',
          bakery: 'from-yellow-500 to-orange-500'
        };
        
        return (
          <section key={category} className="mb-12 bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className={`bg-gradient-to-br ${categoryColors[category] || 'from-gray-400 to-gray-600'} p-3 rounded-xl shadow-md`}>
                  <span className="text-3xl">{categoryIcons[category] || '🛒'}</span>
                </div>
                <div>
                  <h2 className={`text-3xl font-black capitalize ${category === 'vegetables' ? 'text-green-700' : 'text-gray-900'}`}>
                    {category}
                  </h2>
                  <p className="text-sm text-gray-700 font-medium">Fresh & Quality Products</p>
                </div>
              </div>
              <Link 
                to={`/category/${category.toLowerCase()}`} 
                className={`bg-gradient-to-r ${categoryColors[category] || 'from-gray-400 to-gray-600'} text-white px-6 py-3 rounded-xl font-medium flex items-center group shadow-md hover:shadow-lg transition-all`}
              >
                View All
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {productsByCategory[category]?.slice(0, 4).map((product) => (
                <div key={product.id} className="group bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-md overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border-2 border-transparent hover:border-primary">
                  <div className="relative h-48 overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
                    <Link to={`/product/${product.id}`} className="block h-full">
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-full object-cover transition-transform group-hover:scale-125 duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </Link>
                    
                    {/* Wishlist Button */}
                    <button
                      onClick={(e) => handleWishlistToggle(product, e)}
                      className="absolute top-2 right-2 p-2 bg-white/95 backdrop-blur-sm rounded-full shadow-lg hover:bg-white hover:scale-110 transition-all duration-200"
                      aria-label={isInWishlist(product.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      {isInWishlist(product.id) ? (
                        <HeartSolidIcon className="h-5 w-5 text-red-500 animate-pulse" />
                      ) : (
                        <HeartIcon className="h-5 w-5 text-gray-600 hover:text-red-500" />
                      )}
                    </button>

                    {product.discount && (
                      <div className="absolute top-2 left-2 bg-gradient-to-r from-red-500 to-pink-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg animate-pulse">
                        {product.discount}% OFF
                      </div>
                    )}
                  </div>
                  
                  <div className="p-4 bg-white">
                    <Link to={`/product/${product.id}`} className="block">
                      <h3 className="font-bold text-gray-900 mb-2 hover:text-primary transition-colors line-clamp-2 min-h-[3rem]">{product.name}</h3>
                    </Link>
                    <div className="flex justify-between items-center mb-3">
                      <p className="text-primary font-black text-xl">
                        ₹{Math.round(product.price)}
                        {product.discount && (
                          <span className="text-gray-400 text-xs line-through ml-1 block">
                            ₹{Math.round(product.price * (1 + product.discount/100))}
                          </span>
                        )}
                      </p>
                      <div className="flex items-center bg-gradient-to-r from-yellow-400 to-orange-400 px-2.5 py-1 rounded-full shadow-sm">
                        <span className="text-white font-bold">★</span>
                        <span className="text-xs text-white ml-1 font-bold">{product.rating}</span>
                      </div>
                    </div>
                    
                    <button 
                      className="w-full bg-gradient-to-r from-primary to-primary-dark text-white py-2.5 rounded-xl font-bold hover:from-primary-dark hover:to-primary transition-all flex items-center justify-center group shadow-md hover:shadow-lg"
                      onClick={() => handleAddToCart(product)}
                    >
                      <ShoppingCartIcon className="h-4 w-4 mr-2 group-hover:scale-110" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

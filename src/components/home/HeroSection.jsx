import { useState } from 'react';
import { MagnifyingGlassIcon, ClockIcon, TruckIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { useNavigate } from 'react-router-dom';

export default function HeroSection() {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <div className="relative bg-gradient-to-br from-orange-400 via-amber-300 to-green-400 rounded-3xl overflow-hidden shadow-2xl border border-orange-300">
      {/* Vibrant geometric background pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-10 left-10 w-40 h-40 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur-3xl"></div>
        <div className="absolute top-32 right-20 w-32 h-32 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 left-32 w-48 h-48 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-36 h-36 bg-gradient-to-r from-lime-500 to-green-500 rounded-full blur-2xl"></div>
        <div className="absolute top-20 right-1/3 w-28 h-28 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full blur-2xl"></div>
      </div>
      
      {/* Enhanced decorative pattern overlay */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-orange-300/50 via-transparent to-green-300/50"></div>
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-amber-300/40 via-transparent to-transparent"></div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-yellow-300/30 via-transparent to-transparent"></div>
      </div>
      
      {/* Modern geometric patterns */}
      <div className="absolute inset-0 opacity-10">
        <svg className="absolute top-10 left-10 w-20 h-20 text-white" fill="currentColor" viewBox="0 0 100 100">
          <circle cx="20" cy="20" r="2"/>
          <circle cx="40" cy="20" r="2"/>
          <circle cx="60" cy="20" r="2"/>
          <circle cx="80" cy="20" r="2"/>
          <circle cx="20" cy="40" r="2"/>
          <circle cx="40" cy="40" r="2"/>
          <circle cx="60" cy="40" r="2"/>
          <circle cx="80" cy="40" r="2"/>
          <circle cx="20" cy="60" r="2"/>
          <circle cx="40" cy="60" r="2"/>
          <circle cx="60" cy="60" r="2"/>
          <circle cx="80" cy="60" r="2"/>
          <circle cx="20" cy="80" r="2"/>
          <circle cx="40" cy="80" r="2"/>
          <circle cx="60" cy="80" r="2"/>
          <circle cx="80" cy="80" r="2"/>
        </svg>
        <svg className="absolute bottom-10 right-10 w-16 h-16 text-white rotate-45" fill="currentColor" viewBox="0 0 100 100">
          <polygon points="50,5 60,35 90,35 68,55 78,85 50,70 22,85 32,55 10,35 40,35"/>
        </svg>
      </div>
      
      {/* Animated decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-16 left-1/4 w-4 h-4 bg-orange-500 rounded-full animate-pulse shadow-lg"></div>
        <div className="absolute top-32 right-1/3 w-5 h-5 bg-green-500 rounded-full animate-bounce shadow-lg" style={{animationDelay: '0.5s'}}></div>
        <div className="absolute bottom-24 left-1/3 w-4 h-4 bg-yellow-500 rounded-full animate-pulse shadow-lg" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-48 right-1/4 w-3 h-3 bg-amber-500 rounded-full animate-ping" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-32 right-1/2 w-4 h-4 bg-rose-500 rounded-full animate-bounce shadow-lg" style={{animationDelay: '1.5s'}}></div>
        <div className="absolute top-24 left-1/2 w-3 h-3 bg-emerald-500 rounded-full animate-pulse shadow-lg" style={{animationDelay: '0.8s'}}></div>
      </div>
      
      <div className="relative z-20 py-10 px-6 md:px-8 max-w-7xl mx-auto">
        {/* Content background for better readability */}
        <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30">
          <div className="flex flex-col lg:flex-row items-start justify-between gap-6">
            {/* Left content */}
            <div className="w-full lg:w-1/2 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-200 to-amber-200 backdrop-blur-sm rounded-full text-sm font-semibold border border-orange-300 text-orange-800 shadow-lg animate-pulse-glow">
                <TruckIcon className="w-4 h-4 animate-bounce" />
                <span>🎉 Groceries delivered in minutes</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight animate-slide-up">
                <span className="block text-gray-900 drop-shadow-sm">Fresh</span>
                <span className="block text-green-600 drop-shadow-lg neon-text" style={{textShadow: '2px 2px 4px rgba(0,0,0,0.3), 0 0 20px rgba(34, 197, 94, 0.5)'}}>
                  Vegetables,
                </span>
                <span className="block text-gray-900 drop-shadow-sm">Fruits & Dairy</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-800 font-medium leading-relaxed max-w-xl drop-shadow-sm">
                Fresh vegetables, fruits, dairy and more delivered to your doorstep in minutes.
              </p>
            
            {/* Modern Search Bar */}
            <div className="w-full max-w-2xl">
              <form onSubmit={handleSearch} className="relative group">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search for groceries, fruits, vegetables..."
                    className="w-full py-4 px-6 pl-12 rounded-2xl text-gray-800 bg-white border-2 border-gray-200 focus:outline-none focus:border-orange-400 focus:ring-4 focus:ring-orange-100 transition-all duration-300 shadow-lg text-base placeholder-gray-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="absolute left-0 top-0 h-full flex items-center pl-4">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 group-hover:text-orange-500 transition-colors" />
                  </div>
                  <button 
                    type="submit" 
                    className="absolute right-2 top-2 h-10 px-6 flex items-center justify-center rounded-xl text-white font-bold transition-all transform hover:scale-110 shadow-xl border-2 border-white animate-pulse-glow"
                    style={{background: 'linear-gradient(to right, #ea580c, #f97316)'}}
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>
            
              {/* Trust indicators */}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 bg-gradient-to-r from-green-200 to-emerald-200 px-3 py-2 rounded-xl border border-green-300 text-green-800 shadow-lg">
                  <ClockIcon className="w-5 h-5" />
                  <span className="text-sm font-semibold">30-min delivery</span>
                </div>
                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-200 to-cyan-200 px-3 py-2 rounded-xl border border-blue-300 text-blue-800 shadow-lg">
                  <ShieldCheckIcon className="w-5 h-5" />
                  <span className="text-sm font-semibold">Fresh guarantee</span>
                </div>
                <div className="flex items-center gap-2 bg-gradient-to-r from-orange-200 to-yellow-200 px-3 py-2 rounded-xl border border-orange-300 text-orange-800 shadow-lg">
                  <TruckIcon className="w-5 h-5" />
                  <span className="text-sm font-semibold">Free delivery ₹300+</span>
                </div>
              </div>
            </div>
            
            {/* Right column - Illustration, Special Offers & Categories */}
            <div className="w-full lg:w-1/2 space-y-4">
              {/* Modern illustration */}
              <div className="flex justify-center">
                <div className="relative">
                  {/* Main circle with groceries */}
                  <div className="relative w-80 h-80 bg-white rounded-full p-6 flex items-center justify-center shadow-2xl border border-gray-200">
                    <img 
                      src="https://images.unsplash.com/photo-1610348725531-843dff563e2c" 
                      alt="Fresh groceries" 
                      className="rounded-full object-cover w-full h-full shadow-xl transform hover:scale-105 transition-transform duration-500"
                    />
                    
                    {/* Floating elements with vibrant gradient styling and enhanced animations */}
                    <div className="absolute -top-6 -right-6 text-white text-lg font-bold px-6 py-3 rounded-2xl shadow-2xl animate-bounce border-4 border-white ring-4 ring-orange-200 animate-pulse-glow" style={{background: 'linear-gradient(to right, #ea580c, #dc2626, #ec4899)'}}>
                      30% OFF
                    </div>
                    
                    <div className="absolute -bottom-4 -left-4 text-white text-sm font-bold px-5 py-3 rounded-xl shadow-2xl animate-pulse border-3 border-white ring-4 ring-green-200 glass-effect" style={{background: 'linear-gradient(to right, #059669, #10b981, #0d9488)'}}>
                      🚚 Free Delivery
                    </div>
                    
                    <div className="absolute top-6 -left-8 text-white text-sm font-bold px-5 py-3 rounded-xl shadow-2xl animate-pulse delay-500 border-3 border-white ring-4 ring-orange-200 glass-effect" style={{background: 'linear-gradient(to right, #ea580c, #f59e0b, #eab308)'}}>
                      ✨ Fresh Daily
                    </div>
                  </div>
                  
                  {/* Decorative elements */}
                  <div className="absolute -z-10 top-8 left-8 w-24 h-24 bg-orange-400/20 rounded-full blur-xl animate-pulse"></div>
                  <div className="absolute -z-10 bottom-12 right-12 w-32 h-32 bg-orange-400/20 rounded-full blur-2xl animate-pulse delay-1000"></div>
                </div>
              </div>
              
              {/* Today's Special Offers with glassmorphism */}
              <div className="relative bg-gradient-to-r from-purple-50 to-pink-50 border-2 border-purple-200 rounded-2xl p-4 shadow-lg overflow-hidden group hover:shadow-2xl transition-all duration-500">
                {/* Shimmer effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <div className="absolute inset-0 animate-shimmer"></div>
                </div>
                
                <div className="relative z-10 flex items-center gap-3 mb-3">
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-lg shadow-lg animate-scale-bounce">
                    <span className="text-2xl">⚡</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-purple-900">Today's Special Offers</h3>
                    <p className="text-xs text-purple-700">Save big on fresh groceries!</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 relative z-10">
                  <div className="bg-white rounded-lg p-2 border border-purple-200 shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 cursor-pointer">
                    <p className="text-xs font-bold text-orange-600">FIRST10</p>
                    <p className="text-xs text-gray-600">10% off first order</p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-purple-200 shadow-sm hover:shadow-md hover:scale-105 transition-all duration-300 cursor-pointer">
                    <p className="text-xs font-bold text-green-600">FLAT50</p>
                    <p className="text-xs text-gray-600">₹50 off on ₹500+</p>
                  </div>
                </div>
              </div>
              
              {/* Popular Categories with enhanced effects */}
              <div>
                <p className="text-gray-800 text-sm font-semibold mb-3">Popular Categories:</p>
                <div className="flex flex-wrap gap-2">
                  <a href="/category/fruits" className="group bg-red-50 hover:bg-gradient-to-r hover:from-red-100 hover:to-pink-100 border border-red-200 px-4 py-2 rounded-xl transition-all transform hover:scale-110 hover:shadow-lg flex items-center gap-2 shadow-sm">
                    <span className="text-xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">🍎</span> 
                    <span className="font-semibold text-red-700 text-sm">Fruits</span>
                  </a>
                  <a href="/category/vegetables" className="group bg-green-50 hover:bg-gradient-to-r hover:from-green-100 hover:to-emerald-100 border border-green-200 px-4 py-2 rounded-xl transition-all transform hover:scale-110 hover:shadow-lg flex items-center gap-2 shadow-sm">
                    <span className="text-xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">🥦</span> 
                    <span className="font-semibold text-green-700 text-sm">Vegetables</span>
                  </a>
                  <a href="/category/dairy" className="group bg-yellow-50 hover:bg-gradient-to-r hover:from-yellow-100 hover:to-amber-100 border border-yellow-200 px-4 py-2 rounded-xl transition-all transform hover:scale-110 hover:shadow-lg flex items-center gap-2 shadow-sm">
                    <span className="text-xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">🥛</span> 
                    <span className="font-semibold text-yellow-700 text-sm">Dairy</span>
                  </a>
                  <a href="/category/snacks" className="group bg-orange-50 hover:bg-gradient-to-r hover:from-orange-100 hover:to-yellow-100 border border-orange-200 px-4 py-2 rounded-xl transition-all transform hover:scale-110 hover:shadow-lg flex items-center gap-2 shadow-sm">
                    <span className="text-xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">🍿</span> 
                    <span className="font-semibold text-orange-700 text-sm">Snacks</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

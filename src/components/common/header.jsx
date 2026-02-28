import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCartIcon, MagnifyingGlassIcon, UserIcon, MapPinIcon, BellIcon, FunnelIcon, SparklesIcon } from '@heroicons/react/24/outline';
import useAuth from '../../hooks/useAuth';
import useCart from '../../hooks/useCart';
import useUI from '../../hooks/useUI';
import useLocation from '../../hooks/useLocation';
import CartPreview from '../cart/CartPreview';
import LocationModal from '../Location/LocationModal';
import NotificationCenter from '../notifications/NotificationCenter';
import pushNotificationsService from '../../services/pushNotifications';

const Header = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [isPushEnabled, setIsPushEnabled] = useState(false);
  const dropdownRef = useRef(null);
  const notificationRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { totalItems } = useCart();
  const { openLocationModal, openLoginModal } = useUI();
  const { location } = useLocation();

  // Mock notifications
  const notifications = [
    {
      id: 1,
      title: 'Order Delivered',
      message: 'Your order #12345 has been delivered successfully',
      time: '5 mins ago',
      type: 'success',
      orderId: '12345'
    },
    {
      id: 2,
      title: 'Out for Delivery',
      message: 'Your order #12346 is out for delivery',
      time: '15 mins ago',
      type: 'info',
      orderId: '12346'
    },
    {
      id: 3,
      title: 'Order Confirmed',
      message: 'Your order #12347 has been confirmed',
      time: '1 hour ago',
      type: 'success',
      orderId: '12347'
    }
  ];

  // Initialize push notifications when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      const initializePush = async () => {
        try {
          const enabled = localStorage.getItem('pushNotificationsEnabled') === 'true';
          setIsPushEnabled(enabled);
          
          if (enabled) {
            // Setup real-time listeners
            pushNotificationsService.setupRealTimeListeners(user.id);
          }
        } catch (error) {
          console.error('Failed to initialize push notifications:', error);
        }
      };
      
      initializePush();
    }
    
    return () => {
      if (pushNotificationsService) {
        pushNotificationsService.cleanup();
      }
    };
  }, [isAuthenticated, user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setIsNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };


  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm)}`);
    }
  };

  return (
    <>
    <header className="sticky top-0 z-50 bg-white shadow-md border-b border-gray-100">
      {/* Gradient accent line */}
      <div className="h-1 bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 gradient-border"></div>
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Left Section: Logo + Location */}
            <div className="flex items-center space-x-4">
              {/* Modern Logo */}
              <Link to="/" className="flex items-center space-x-3 group">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-dark rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all transform group-hover:scale-105">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.35 2.35a.5.5 0 00.35.85h14M7 13v6a2 2 0 002 2h6a2 2 0 002-2v-6M9 19h.01M20 19h.01"/>
                    </svg>
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">!</span>
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-xl font-black text-gray-900 tracking-tight">Rapidmart</span>
                  <span className="text-xs text-gray-500 -mt-1">Express Delivery</span>
                </div>
              </Link>

              {/* Location Button */}
              <button
                onClick={openLocationModal}
                className="flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 px-3 rounded-lg transition-all duration-200 border border-gray-200"
              >
                <MapPinIcon className="h-5 w-5 text-primary" />
                <div className="flex flex-col items-start">
                  <span className="text-xs text-gray-500">Deliver to</span>
                  <span className="text-sm font-medium truncate max-w-24">
                    {location?.name || 'Select Location'}
                  </span>
                </div>
              </button>
            </div>
            
            {/* Center Section: Search Bar with AI */}
            <form onSubmit={handleSearch} className="flex-1 max-w-lg">
              <div className="relative flex gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search with AI assistance for smart results..."
                    className="w-full py-3 px-5 pl-12 pr-20 rounded-2xl text-gray-800 bg-gray-50 border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary focus:bg-white transition-all text-sm"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <div className="absolute left-0 top-0 h-full flex items-center pl-4">
                    <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
                  </div>
                  {/* AI Indicator */}
                  <div className="absolute left-8 top-1 flex items-center">
                    <div className="flex items-center space-x-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs font-medium px-2 py-0.5 rounded-full shadow-sm">
                      <SparklesIcon className="w-3 h-3" />
                      <span>AI</span>
                    </div>
                  </div>
                  <button 
                    type="submit" 
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-primary hover:bg-primary-dark text-white text-sm font-medium rounded-xl transition-all transform hover:scale-105"
                  >
                    Search
                  </button>
                </div>
                {/* Filter Button */}
                <button
                  type="button"
                  onClick={() => {
                    navigate(`/search?type=all-products&showFilters=true`);
                  }}
                  className="p-3 bg-gray-50 hover:bg-primary hover:text-white text-gray-700 border border-gray-200 rounded-xl transition-all flex items-center justify-center"
                  title="Filter All Products"
                >
                  <FunnelIcon className="h-5 w-5" />
                </button>
              </div>
            </form>
            
            {/* Right Section: Navigation */}
            <nav className="flex items-center space-x-3">
              {/* Notification Icon */}
              <div className="relative" ref={notificationRef}>
                <button 
                  onClick={() => setIsNotificationOpen(!isNotificationOpen)}
                  className="relative group p-3 hover:bg-gray-100 rounded-xl transition-all flex items-center"
                  aria-label="Notifications"
                >
                  <BellIcon className="h-6 w-6 text-gray-700 group-hover:text-primary transition-colors" />
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg">
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </span>
                  )}
                  {isPushEnabled && (
                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </button>

                {/* Enhanced Notification Center */}
                <NotificationCenter
                  isOpen={isNotificationOpen}
                  onClose={() => setIsNotificationOpen(false)}
                  notifications={[]}
                />
              </div>

              {/* Cart Icon */}
              <button 
                onClick={() => setIsCartOpen(true)}
                className="relative group p-3 hover:bg-gray-100 rounded-xl transition-all flex items-center"
                aria-label="Open cart"
              >
                <ShoppingCartIcon className="h-6 w-6 text-gray-700 group-hover:text-primary transition-colors" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg animate-pulse">
                    {totalItems}
                  </span>
                )}
              </button>
              
              {/* User Account */}
              {isAuthenticated ? (
                <div className="relative" ref={dropdownRef}>
                  <button 
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 px-4 rounded-xl transition-all duration-200 border border-gray-200"
                  >
                    <UserIcon className="h-5 w-5" />
                    <span className="font-medium text-sm">{user?.name || 'Account'}</span>
                  </button>
                  {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg py-2 z-10 border border-gray-200">
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          console.log('Profile button clicked');
                          navigate('/profile?tab=profile');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Profile</span>
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          console.log('Orders button clicked');
                          navigate('/profile?tab=orders');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" />
                        </svg>
                        <span className="font-medium">My Orders</span>
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          console.log('Addresses button clicked');
                          navigate('/profile?tab=addresses');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Saved Addresses</span>
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          console.log('Wishlist button clicked');
                          navigate('/profile?tab=wishlist');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Wishlist</span>
                      </button>
                      <div className="border-t border-gray-100 my-2"></div>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          console.log('Help & Support button clicked');
                          navigate('/help-support');
                          setIsDropdownOpen(false);
                        }}
                        className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-gray-50 transition-colors text-left"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Help & Support</span>
                      </button>
                      <button 
                        onClick={() => {
                          setIsDropdownOpen(false);
                          handleLogout();
                        }} 
                        className="flex items-center w-full text-left px-4 py-3 text-red-600 hover:bg-red-50 transition-colors rounded-lg mx-2"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V4a1 1 0 00-1-1H3zm11 4a1 1 0 10-2 0v4a1 1 0 102 0V7z" clipRule="evenodd" />
                        </svg>
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  onClick={openLoginModal}
                  className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-2 px-4 rounded-xl transition-all duration-200 shadow-sm"
                >
                  <UserIcon className="h-5 w-5" />
                  <span className="font-medium text-sm">Login</span>
                </button>
              )}
            </nav>
          </div>
        </div>
      </header>
      
      <CartPreview isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <LocationModal />
    </>
  );
};

export default Header;
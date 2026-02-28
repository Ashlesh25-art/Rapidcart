// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Corrected Imports
import Header from './components/common/header';
import Footer from './components/common/Footer';
import HomePage from './pages/Home';
import CategoriesPage from './pages/Categories';
import CategoryPage from './pages/Category';
import SearchPage from './pages/Search';
import ProductDetailPage from './pages/ProductDetail';
import ProfilePage from './pages/Profile';
import CartPage from './pages/Cart';
import CheckoutPage from './pages/Checkout';
import OrderTrackingPage from './pages/OrderTracking';
import AboutUsPage from './pages/AboutUs';
import ContactPage from './pages/Contact';
import FAQPage from './pages/FAQ';
import HelpSupportPage from './pages/HelpSupport';
import SupportAdminPage from './pages/SupportAdmin';

import Notification from './components/common/Notification';
import LoginModal from './components/auth/LoginModal';
import LocationModal from './components/Location/LocationModal';
import ActiveOrderAlert from './components/tracking/ActiveOrderAlert';

// Context Providers
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LocationProvider } from './context/LocationContext';
import { UIProvider } from './context/UIContext';
import { WishlistProvider } from './context/WishlistContext';
import { TrackingProvider } from './context/TrackingContext';

function App() {
  return (
    <Router>
      <AppProvider>
        <AuthProvider>
          <CartProvider>
            <LocationProvider>
              <WishlistProvider>
                <TrackingProvider>
                  <UIProvider>
                  {/* Global Components */}
                  <Notification />
                  <LoginModal />
                  <LocationModal />
                  <ActiveOrderAlert />
                  <div className="flex flex-col min-h-screen bg-gray-50">
                    <Header />
                    <main className="flex-grow container mx-auto px-4 pt-6 pb-8">
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/categories" element={<CategoriesPage />} />
                    <Route path="/category/:categoryId" element={<CategoryPage />} />
                    <Route path="/search" element={<SearchPage />} />
                    <Route path="/product/:id" element={<ProductDetailPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route path="/checkout" element={<CheckoutPage />} />
                    <Route path="/track/:orderId" element={<OrderTrackingPage />} />
                    <Route path="/about" element={<AboutUsPage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/faq" element={<FAQPage />} />
                    <Route path="/help-support" element={<HelpSupportPage />} />
                    <Route path="/support-admin" element={<SupportAdminPage />} />
                  </Routes>
                </main>
                <Footer />
              </div>
              </UIProvider>
            </TrackingProvider>
          </WishlistProvider>
        </LocationProvider>
      </CartProvider>
    </AuthProvider>
  </AppProvider>
</Router>
  );
}

export default App;
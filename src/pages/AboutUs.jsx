import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const AboutUs = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50/30 to-pink-50/30 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 mb-8 transition-all group font-bold text-lg"
        >
          <ArrowLeftIcon className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </button>
        {/* Header Section */}
        <div className="text-center mb-12 animate-slide-up">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
            About <span className="text-orange-500">Insta</span><span className="text-pink-500">Mart</span>
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-pink-500 mx-auto mb-6 rounded-full"></div>
          <p className="text-xl text-gray-600 leading-relaxed">
            Your trusted partner for fresh groceries and everyday essentials, delivered with care.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          {/* Our Story */}
          <div className="animate-slide-up stagger-1">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all">
              <div className="text-4xl mb-4">🚀</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
              <p className="text-gray-600 leading-relaxed mb-4">
                InstaMart was created with a simple vision: to make grocery shopping convenient, fast, and reliable. 
                We believe everyone deserves access to fresh, quality groceries without the hassle of traditional shopping.
              </p>
              <p className="text-gray-600 leading-relaxed">
                From farm-fresh vegetables to daily essentials, we're committed to delivering the best products 
                right to your doorstep in minutes, not hours.
              </p>
            </div>
          </div>

          {/* What We Offer */}
          <div className="animate-slide-up stagger-2">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all">
              <div className="text-4xl mb-4">🛒</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">What We Offer</h2>
              <ul className="text-gray-600 space-y-3">
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Fresh fruits and vegetables</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Dairy products and eggs</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Bakery items and fresh bread</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Premium meat and seafood</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Household essentials</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-green-500">✓</span>
                  <span>Lightning-fast delivery</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Developer Section */}
        <div className="animate-slide-up stagger-3">
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 hover:shadow-xl transition-all">
            <div className="text-4xl mb-4">👨‍💻</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Built with Passion</h2>
            <p className="text-gray-600 leading-relaxed mb-4">
              Developed by <strong className="text-gray-900 font-black">S Ashlesh</strong>
            </p>
            <p className="text-gray-600 leading-relaxed mb-6">
              This entire platform, including the comprehensive database architecture, real-time analytics, 
              and seamless user experience, has been meticulously crafted from the ground up. Every line of 
              code represents a commitment to excellence and innovation in the digital marketplace.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-all">
                <div className="text-3xl mb-2">🎨</div>
                <h3 className="font-bold text-gray-900 mb-2">Frontend</h3>
                <p className="text-gray-600 text-sm">React.js, Modern UI/UX</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-all">
                <div className="text-3xl mb-2">⚡</div>
                <h3 className="font-bold text-gray-900 mb-2">Backend</h3>
                <p className="text-gray-600 text-sm">Flask, Python, RESTful APIs</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-all">
                <div className="text-3xl mb-2">🗄️</div>
                <h3 className="font-bold text-gray-900 mb-2">Database</h3>
                <p className="text-gray-600 text-sm">SQLite, Real-time Analytics</p>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-slide-up stagger-4">
          <div className="text-center bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Lightning Fast</h3>
            <p className="text-gray-600">Orders delivered in minutes, not hours</p>
          </div>
          <div className="text-center bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="text-4xl mb-4">🌱</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Always Fresh</h3>
            <p className="text-gray-600">Premium quality products every time</p>
          </div>
          <div className="text-center bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="text-4xl mb-4">📱</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Smart Platform</h3>
            <p className="text-gray-600">Intuitive design for seamless shopping</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
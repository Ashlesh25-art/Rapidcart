import React from 'react';
import HeroSection from '../components/home/HeroSection';
import CategoriesGrid from '../components/home/CategoriesGrid';
import ProductsSection from '../components/home/ProductsSection';
import OffersSlider from '../components/home/OffersSlider';
import QuickStats from '../components/home/QuickStats';
import useAuth from '../hooks/useAuth';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50/30 to-pink-50/30 -mt-6">
      <HeroSection />
      <div className="container mx-auto px-4 py-8 mt-6">
        <div className="animate-slide-up">
          <OffersSlider />
        </div>
        <div className="animate-slide-up stagger-1">
          <CategoriesGrid />
        </div>
        
        <div className="animate-slide-up stagger-3">
          <ProductsSection />
        </div>
      </div>
      <div className="animate-slide-up stagger-4">
        <QuickStats />
      </div>
    </div>
  );
}

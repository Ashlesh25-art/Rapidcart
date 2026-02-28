import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

export default function OffersSlider() {
  // Sample offers data (in a real app, this would come from an API or context)
  // Gradient fallback styles for banners
  const getGradientStyle = (offer) => {
    const gradients = {
      1: 'linear-gradient(135deg, #059669 0%, #10b981 50%, #0f766e 100%)', // Green vegetables
      2: 'linear-gradient(135deg, #ea580c 0%, #dc2626 50%, #be185d 100%)', // Orange fruits  
      3: 'linear-gradient(135deg, #2563eb 0%, #4338ca 50%, #7c3aed 100%)', // Blue dairy
      4: 'linear-gradient(135deg, #d97706 0%, #ca8a04 50%, #ea580c 100%)', // Amber grains
      5: 'linear-gradient(135deg, #e11d48 0%, #ec4899 50%, #dc2626 100%)'  // Rose bakery
    };
    return gradients[offer.id] || gradients[1];
  };

  const offers = [
    {
      id: 1,
      title: 'Fresh & Organic Vegetables',
      description: '50% OFF on your first vegetable order',
      image: 'https://images.unsplash.com/photo-1574226516831-e1dff420e562?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80',
      backgroundColor: 'bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700',
      textColor: 'text-white',
      buttonColor: 'bg-white text-green-600 hover:bg-green-50 border-2 border-white',
      code: 'FRESH50',
      link: '/category/vegetables'
    },
    {
      id: 2,
      title: 'Premium Fresh Fruits',
      description: 'Free delivery on orders above ₹500',
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80',
      backgroundColor: 'bg-gradient-to-br from-orange-600 via-red-600 to-pink-700',
      textColor: 'text-white',
      buttonColor: 'bg-white text-red-600 hover:bg-red-50 border-2 border-white',
      code: 'FREEDEL',
      link: '/category/fruits'
    },
    {
      id: 3,
      title: 'Farm Fresh Dairy Products',
      description: 'Buy 2 Get 1 Free on all dairy items',
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80',
      backgroundColor: 'bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700',
      textColor: 'text-white',
      buttonColor: 'bg-white text-blue-600 hover:bg-blue-50 border-2 border-white',
      code: 'DAIRY2GET1',
      link: '/category/dairy'
    },
    {
      id: 4,
      title: 'Organic Grains & Cereals',
      description: '30% OFF on all organic products',
      image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80',
      backgroundColor: 'bg-gradient-to-br from-amber-600 via-yellow-600 to-orange-600',
      textColor: 'text-white',
      buttonColor: 'bg-white text-orange-600 hover:bg-orange-50 border-2 border-white',
      code: 'ORGANIC30',
      link: '/category/grains'
    },
    {
      id: 5,
      title: 'Fresh Bakery Items',
      description: 'Freshly baked daily - 25% OFF today',
      image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2940&q=80',
      backgroundColor: 'bg-gradient-to-br from-rose-600 via-pink-600 to-red-700',
      textColor: 'text-white',
      buttonColor: 'bg-white text-pink-600 hover:bg-pink-50 border-2 border-white',
      code: 'BAKERY25',
      link: '/category/bakery'
    }
  ];

  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev === offers.length - 1 ? 0 : prev + 1));
    }, 5000);
    
    return () => clearInterval(interval);
  }, [offers.length]);

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev === offers.length - 1 ? 0 : prev + 1));
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? offers.length - 1 : prev - 1));
  };

  return (
    <section className="mb-12 relative">
      <div className="overflow-hidden rounded-2xl relative h-64 md:h-80 shadow-2xl">
        <div 
          className="flex transition-transform duration-700 ease-in-out h-full"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {offers.map((offer) => (
            <div 
              key={offer.id} 
              className={`min-w-full h-full ${offer.backgroundColor} flex items-center relative overflow-hidden`}
              style={{ 
                background: getGradientStyle(offer),
                minHeight: '100%'
              }}
            >
              {/* Enhanced dark overlay for better text contrast */}
              <div className="absolute inset-0 bg-black/20"></div>
              
              {/* Background pattern - reduced opacity and size to prevent text coverage */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-20 left-20 w-16 h-16 bg-white rounded-full blur-2xl"></div>
                <div className="absolute bottom-20 right-20 w-12 h-12 bg-white rounded-full blur-xl"></div>
                <div className="absolute top-1/2 right-1/3 w-8 h-8 bg-white rounded-full blur-lg"></div>
              </div>

              <div className="container mx-auto px-6 flex items-center justify-between relative z-10">
                <div className={`${offer.textColor} max-w-lg`}>
                  <div className="mb-4">
                    <span className="inline-block bg-white/30 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-bold text-white border-2 border-white/50 shadow-lg">
                      Limited Time Offer
                    </span>
                  </div>
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-black mb-4 leading-tight text-white drop-shadow-xl bg-black/20 backdrop-blur-sm rounded-lg px-4 py-2 inline-block">
                    {offer.title}
                  </h2>
                  <p className="text-lg md:text-xl mb-6 opacity-95 leading-relaxed text-white drop-shadow-lg bg-black/15 backdrop-blur-sm rounded-lg px-4 py-2">
                    {offer.description}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <Link 
                      to={offer.link} 
                      className={`inline-flex items-center ${offer.buttonColor} font-bold py-4 px-8 rounded-xl transition-all duration-200 shadow-2xl hover:shadow-3xl transform hover:scale-110 text-lg`}
                    >
                      🛒 Shop Now →
                    </Link>
                    {offer.code && (
                      <div className="bg-white/30 backdrop-blur-sm border-2 border-white/50 px-4 py-3 rounded-xl shadow-lg">
                        <span className="text-white font-mono text-sm font-bold">Code: {offer.code}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="hidden lg:block">
                  <div className="relative">
                    <img 
                      src={offer.image} 
                      alt={offer.title} 
                      className="h-56 w-56 object-cover rounded-2xl shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-300"
                    />
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-white rounded-full shadow-lg"></div>
                    <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-white rounded-full shadow-lg"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Navigation buttons */}
      <button 
        onClick={goToPrevSlide}
        className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white hover:shadow-xl transition-all duration-200 border border-white/20"
      >
        <ChevronLeftIcon className="h-6 w-6 text-gray-800" />
      </button>
      
      <button 
        onClick={goToNextSlide}
        className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white hover:shadow-xl transition-all duration-200 border border-white/20"
      >
        <ChevronRightIcon className="h-6 w-6 text-gray-800" />
      </button>
      
      {/* Dots indicator */}
      <div className="flex justify-center mt-6">
        {offers.map((_, index) => (
          <button 
            key={index} 
            onClick={() => setCurrentSlide(index)}
            className={`h-3 w-3 mx-2 rounded-full transition-all duration-200 ${
              index === currentSlide 
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 shadow-lg scale-125' 
                : 'bg-gray-300 hover:bg-gray-400'
            }`}
          ></button>
        ))}
      </div>
    </section>
  );
}

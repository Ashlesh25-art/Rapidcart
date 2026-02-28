import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export default function CategoryCard({ category }) {
  if (!category) {
    return (
      <div className="animate-pulse">
        <div className="bg-gray-200 rounded-2xl h-48 w-full"></div>
      </div>
    );
  }

  return (
    <Link 
      to={`/category/${category.id}`}
      className="group relative bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 card-3d border border-gray-100 animate-slide-up"
    >
      {/* Animated gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${category.gradientFrom || 'from-blue-400'} ${category.gradientTo || 'to-purple-600'} opacity-10 group-hover:opacity-30 transition-all duration-500`}></div>
      
      {/* Shimmer effect on hover */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
        <div className="absolute inset-0 animate-shimmer"></div>
      </div>
      
      {/* Image container with enhanced effects */}
      <div className="relative h-32 overflow-hidden">
        <img 
          src={category.image} 
          alt={category.name} 
          className="w-full h-full object-cover group-hover:scale-125 group-hover:rotate-2 transition-all duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent group-hover:from-black/60 transition-all duration-500"></div>
        
        {/* Floating sparkle effect */}
        <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full opacity-0 group-hover:opacity-100 animate-pulse"></div>
        <div className="absolute bottom-4 left-4 w-1.5 h-1.5 bg-white rounded-full opacity-0 group-hover:opacity-100 animate-pulse delay-100"></div>
      </div>
      
      {/* Content */}
      <div className="relative p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className={`font-bold text-lg group-hover:text-gray-900 transition-colors ${category.featured ? 'text-xl font-extrabold text-green-600' : 'text-gray-800'}`}>
              {category.name}
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              {category.itemCount || '50+'} items
            </p>
          </div>
          
          <div className="flex items-center justify-center w-10 h-10 bg-gray-100 group-hover:bg-primary group-hover:text-white rounded-full transition-all duration-300 transform group-hover:scale-110">
            <ArrowRightIcon className="w-5 h-5" />
          </div>
        </div>
        
        {/* Category description */}
        {category.description && (
          <p className="text-xs text-gray-500 mt-2 line-clamp-2">
            {category.description}
          </p>
        )}
        
        {/* Discount badge */}
        {category.discount && (
          <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
            {category.discount}% OFF
          </div>
        )}
      </div>
      
      {/* Hover effect border */}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary rounded-2xl transition-colors duration-300"></div>
    </Link>
  );
}

import { Link } from 'react-router-dom';
import CategoryCard from '../product/CategoryCard';
import { ArrowRightIcon } from '@heroicons/react/24/outline';

export default function CategoriesGrid() {
  const categories = [
    {
      id: 'fruits',
      name: 'Fresh Fruits',
      image: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-red-400',
      gradientTo: 'to-pink-500',
      itemCount: '45',
      description: 'Fresh seasonal fruits picked daily',
      discount: 15
    },
    {
      id: 'vegetables',
      name: 'Vegetables',
      image: 'https://images.unsplash.com/photo-1566385101042-1a0aa0c1268c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1632&q=80',
      gradientFrom: 'from-green-400',
      gradientTo: 'to-emerald-500',
      itemCount: '60',
      description: 'Farm-fresh organic vegetables',
      discount: 10,
      featured: true
    },
    {
      id: 'dairy',
      name: 'Dairy & Eggs',
      image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-yellow-400',
      gradientTo: 'to-orange-400',
      itemCount: '25',
      description: 'Fresh dairy products and eggs'
    },
    {
      id: 'bakery',
      name: 'Bakery',
      image: 'https://images.unsplash.com/photo-1608198093002-ad4e005484ec?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1632&q=80',
      gradientFrom: 'from-amber-400',
      gradientTo: 'to-orange-500',
      itemCount: '30',
      description: 'Fresh baked goods daily',
      discount: 20
    },
    {
      id: 'meat',
      name: 'Meat & Seafood',
      image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-red-500',
      gradientTo: 'to-rose-600',
      itemCount: '35',
      description: 'Premium quality meat and seafood'
    },
    {
      id: 'snacks',
      name: 'Snacks',
      image: 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1170&q=80',
      gradientFrom: 'from-orange-400',
      gradientTo: 'to-red-500',
      itemCount: '80',
      description: 'Healthy and tasty snacks'
    },
    {
      id: 'beverages',
      name: 'Beverages',
      image: 'https://images.unsplash.com/photo-1437418747212-8d9709afab22?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      gradientFrom: 'from-blue-400',
      gradientTo: 'to-cyan-500',
      itemCount: '40',
      description: 'Refreshing drinks and beverages'
    },
    {
      id: 'household',
      name: 'Household',
      image: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
      gradientFrom: 'from-purple-400',
      gradientTo: 'to-indigo-500',
      itemCount: '70',
      description: 'Essential household items'
    }
  ];

  return (
    <section className="mb-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-black text-gray-900 mb-2">Shop by Category</h2>
          <p className="text-gray-700 font-medium">Discover fresh products in every category</p>
        </div>
        <Link 
          to="/categories" 
          className="group flex items-center gap-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all transform hover:scale-105"
        >
          View All
          <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((category, index) => (
          <div key={category.id} className={`stagger-${index + 1}`}>
            <CategoryCard category={category} />
          </div>
        ))}
      </div>
    </section>
  );
}
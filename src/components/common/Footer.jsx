import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white py-12 mt-16 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-orange-400 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-pink-400 rounded-full blur-3xl animate-float-delayed"></div>
      </div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info with enhanced styling */}
          <div className="animate-slide-up">
            <h3 className="text-2xl font-black mb-4 text-white">
              <span className="text-orange-400">Insta</span><span className="text-pink-400">Mart</span>
            </h3>
            <p className="text-gray-200 mb-4 leading-relaxed font-medium">
              Your one-stop shop for fresh groceries and everyday essentials delivered in minutes! 🛒✨
            </p>
          </div>
          
          {/* Quick Links with hover effects */}
          <div className="animate-slide-up stagger-1">
            <h4 className="text-lg font-bold mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">→ Home</Link></li>
              <li><Link to="/about" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">→ About Us</Link></li>
              <li><Link to="/contact" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">→ Contact</Link></li>
              <li><Link to="/faq" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">→ FAQ</Link></li>
            </ul>
          </div>
          
          {/* Categories with enhanced styling */}
          <div className="animate-slide-up stagger-2">
            <h4 className="text-lg font-bold mb-4 text-white">Categories</h4>
            <ul className="space-y-2">
              <li><Link to="/category/fruits" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">🍎 Fruits</Link></li>
              <li><Link to="/category/vegetables" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">🥦 Vegetables</Link></li>
              <li><Link to="/category/dairy" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">🥛 Dairy & Eggs</Link></li>
              <li><Link to="/category/bakery" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">🍞 Bakery</Link></li>
              <li><Link to="/category/meat" className="text-gray-200 hover:text-orange-400 transition-all hover:translate-x-1 inline-block font-medium">🥩 Meat & Seafood</Link></li>
            </ul>
          </div>
          
          {/* Contact Info with icons */}
          <div className="animate-slide-up stagger-3">
            <h4 className="text-lg font-bold mb-4 text-white">Contact Us</h4>
            <address className="not-italic text-gray-200 space-y-2">
              <p className="flex items-center gap-2 font-medium">📍 Manyata Tech Park, Nagavara</p>
              <p className="flex items-center gap-2 font-medium">🏙️ Bangalore, Karnataka, India</p>
              <p className="flex items-center gap-2 font-medium">✉️ ashleshskumar12@gmail.com</p>
              <p className="flex items-center gap-2 font-medium">📞 +91 8951248413</p>
            </address>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-200">
          <p className="font-medium">&copy; {new Date().getFullYear()} Rapidmart. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

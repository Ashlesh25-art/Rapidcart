import { Link } from 'react-router-dom';
import useCart from '../../hooks/useCart';

const CartSummary = () => {
  const { cartItems, totalAmount, totalItems, clearCart } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold mb-4">Your cart is empty</h2>
        <p className="text-gray-600 mb-6">Add some items to your cart to get started!</p>
        <Link
          to="/"
          className="bg-primary text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-600 transition-colors"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6">Order Summary</h2>
      
      <div className="space-y-3 mb-6">
        <div className="flex justify-between">
          <span>Items ({totalItems}):</span>
          <span className="font-semibold">${totalAmount.toFixed(2)}</span>
        </div>
        
        <div className="flex justify-between">
          <span>Shipping:</span>
          <span className="font-semibold">$5.99</span>
        </div>
        
                <div className="flex justify-between py-2">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-semibold">₹{Math.round(totalAmount)}</span>
        </div>
        
        <div className="flex justify-between py-2">
          <span className="text-gray-600">Delivery</span>
          <span className="font-semibold">₹40</span>
        </div>
        
        <div className="flex justify-between py-2 border-b pb-4">
          <span className="text-gray-600">Tax (5%)</span>
          <span className="font-semibold">₹{Math.round(totalAmount * 0.05)}</span>
        </div>
        
        <div className="flex justify-between py-4 font-bold text-lg">
          <span>Total</span>
          <span className="text-primary">
            ₹{Math.round(totalAmount + 40 + totalAmount * 0.05)}
          </span>
        </div>
      </div>

      <div className="space-y-3">
        <Link
          to="/checkout"
          style={{
            backgroundColor: '#ea580c',
            color: '#ffffff',
            fontWeight: 'bold',
            padding: '0.75rem 1rem',
            textAlign: 'center',
            display: 'block',
            borderRadius: '0.5rem'
          }}
          className="w-full hover:bg-orange-700 transition-colors"
        >
          Proceed to Checkout
        </Link>
        
        <button
          onClick={clearCart}
          className="w-full border border-red-500 text-red-500 py-2 px-4 rounded-lg font-semibold hover:bg-red-50 transition-colors"
        >
          Clear Cart
        </button>
        
        <Link
          to="/"
          className="w-full border border-primary text-primary py-2 px-4 rounded-lg font-semibold hover:bg-primary-50 transition-colors block text-center"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
};

export default CartSummary;

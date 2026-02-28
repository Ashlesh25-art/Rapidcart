import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useCart from '../hooks/useCart';
import { PlusIcon, MinusIcon, XMarkIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';

export default function Cart() {
  const navigate = useNavigate();
  const { items, totalPrice, removeItem, updateItemQuantity } = useCart();

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Back Button */}
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-primary hover:text-primary-dark mb-6 transition-all group font-bold"
          >
            <ArrowLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span>Continue Shopping</span>
          </button>

          {/* Empty Cart Message */}
          <div className="text-center bg-white rounded-lg p-12 shadow border mb-8">
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <span className="text-5xl">🛒</span>
            </div>
            <h2 className="text-2xl font-bold mb-4 text-gray-900">Your cart is empty</h2>
            <p className="mb-8 text-gray-600">Looks like you haven't added anything to your cart yet.</p>
            <button
              onClick={() => navigate('/')}
              className="inline-block bg-orange-500 text-white px-8 py-3 rounded-lg font-bold hover:bg-orange-600 transition-all"
            >
              Start Shopping
            </button>
          </div>


        </div>
      </div>
    );
  }

  // Calculate delivery fee and total
  const deliveryFee = 40;
  const total = totalPrice + deliveryFee;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button with enhanced styling */}
      <button 
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-primary hover:text-primary-dark mb-6 transition-all group font-bold"
      >
        <ArrowLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
        <span>Continue Shopping</span>
      </button>
      
      <h1 className="text-4xl font-black mb-8 text-orange-600">Your Shopping Cart</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-2/3 space-y-4">
          {items.map((item, index) => (
            <div key={item.id} className="flex border rounded-lg p-4 hover:shadow-lg transition-all bg-white">
              <div className="w-28 h-28 rounded-lg overflow-hidden flex-shrink-0 border">
                <img 
                  src={item.image} 
                  alt={item.name} 
                  className="w-full h-full object-cover"
                />
              </div>
              
              <div className="ml-4 flex-1">
                <div className="flex justify-between">
                  <h3 className="font-bold text-lg text-gray-900">{item.name}</h3>
                  <button 
                    onClick={() => removeItem(item.id)}
                    className="text-gray-400 hover:text-red-500 hover:scale-125 transition-all"
                    aria-label="Remove item"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>
                
                <p className="text-sm text-gray-500 font-medium">{item.variant || ''}</p>
                <div className="mt-4 flex justify-between items-center">
                  <div className="flex items-center border-2 border-orange-200 rounded-xl overflow-hidden shadow-md bg-white">
                    <button 
                      onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="p-2 text-orange-600 hover:bg-orange-50 disabled:opacity-50 font-bold transition-all hover:scale-110"
                      aria-label="Decrease quantity"
                    >
                      <MinusIcon className="h-5 w-5" />
                    </button>
                    <span className="px-4 text-sm font-bold">{item.quantity}</span>
                    <button 
                      onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                      className="p-2 text-orange-600 hover:bg-orange-50 font-bold transition-all hover:scale-110"
                      aria-label="Increase quantity"
                    >
                      <PlusIcon className="h-5 w-5" />
                    </button>
                  </div>
                  <p className="font-black text-xl text-orange-600">₹{Math.round(item.price * item.quantity)}</p>
                </div>
              </div>
            </div>
          ))}
          
          {/* Continue Shopping Button */}
          <button 
            onClick={() => navigate('/')}
            className="w-full bg-white border-2 border-orange-500 text-orange-600 text-center py-3 rounded-lg font-bold hover:bg-orange-50 transition-all mt-4"
          >
            Continue Shopping
          </button>
        </div>
        
        <div className="md:w-1/3 bg-white p-6 rounded-lg h-fit shadow border">
          <h2 className="text-xl font-bold mb-6 text-gray-900">Order Summary</h2>
          <div className="border-b pb-4 mb-4 space-y-3">
            <div className="flex justify-between text-gray-700">
              <span>Subtotal</span>
              <span className="font-bold">₹{Math.round(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Delivery Fee</span>
              <span className="font-bold">₹{deliveryFee}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Tax (5%)</span>
              <span className="font-bold">₹{Math.round(totalPrice * 0.05)}</span>
            </div>
          </div>
          <div className="flex justify-between font-bold text-lg mb-6 text-gray-900">
              <span>Total</span>
              <span className="text-xl text-orange-600">₹{Math.round(total)}</span>
            </div>
          
          <Link 
            to="/checkout" 
            style={{
              backgroundColor: '#ea580c',
              color: '#ffffff',
              fontWeight: 'bold',
              fontSize: '1.25rem',
              padding: '1.25rem',
              textAlign: 'center',
              display: 'block',
              borderRadius: '0.75rem'
            }}
            className="block w-full hover:bg-orange-700 transition-all shadow-2xl border-4 border-orange-700"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
import React from 'react';
import { Link } from 'react-router-dom';
import useCart from '../../hooks/useCart';
import { XMarkIcon, ShoppingBagIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline';

export default function CartPreview({ isOpen, onClose }) {
  const { items, totalItems, totalPrice, updateItemQuantity, removeItem } = useCart();
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity" 
        onClick={onClose}
      ></div>
      
      {/* Cart panel */}
      <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold flex items-center">
            <ShoppingBagIcon className="h-5 w-5 mr-2" />
            Your Cart ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </h2>
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-8">
              <div className="mx-auto w-16 h-16 mb-4 text-gray-300">
                <ShoppingBagIcon className="h-full w-full" />
              </div>
              <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
              <p className="text-gray-500 mb-4">Looks like you haven't added any products to your cart yet.</p>
              <button 
                onClick={onClose}
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(item => (
                <div key={item.id} className="flex border rounded-lg p-3 hover:shadow-sm transition-shadow">
                  <div className="w-20 h-20 rounded-md overflow-hidden flex-shrink-0">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="ml-4 flex-1">
                    <div className="flex justify-between">
                      <h3 className="font-medium">{item.name}</h3>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>
                    
                    <p className="text-sm text-gray-500">{item.variant || ''}</p>
                    <div className="mt-2 flex justify-between items-center">
                      <div className="flex items-center border rounded-md">
                        <button 
                          onClick={() => updateItemQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="p-1 text-gray-500 hover:text-primary disabled:opacity-50"
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                        <span className="px-2 text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => updateItemQuantity(item.id, item.quantity + 1)}
                          className="p-1 text-gray-500 hover:text-primary"
                        >
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="font-semibold">₹{Math.round(item.price * item.quantity)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {items.length > 0 && (
          <div className="border-t p-4 space-y-4">
            <div className="flex justify-between text-lg font-semibold">
              <span>Subtotal:</span>
              <span>₹{Math.round(totalPrice)}</span>
            </div>
            <p className="text-sm text-gray-500">Shipping and taxes calculated at checkout</p>
            <div className="grid grid-cols-2 gap-2">
              <Link 
                to="/cart" 
                onClick={onClose}
                className="bg-white border border-primary text-primary py-2 rounded-lg text-center hover:bg-gray-50 transition-colors"
              >
                View Cart
              </Link>
              <Link 
                to="/checkout" 
                onClick={onClose}
                className="bg-primary text-white py-2 rounded-lg text-center hover:bg-primary-dark transition-colors"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../../context/CartContext';
import { AuthContext } from '../../context/AuthContext';
import { LocationContext } from '../../context/LocationContext';
import { TrackingContext } from '../../context/TrackingContext';
import { UIContext } from '../../context/UIContext';
import Modal from '../common/Modal';

const CheckoutModal = () => {
  const navigate = useNavigate();
  const { cartItems, totalAmount, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const { location } = useContext(LocationContext);
  const { createOrder } = useContext(TrackingContext);
  const { showCheckout, setShowCheckout, showNotification } = useContext(UIContext);
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [deliverySlot, setDeliverySlot] = useState('10min');
  
  const deliverySlots = [
    { id: '10min', label: '10 Minutes', fee: 29, description: 'Express delivery' },
    { id: '30min', label: '30 Minutes', fee: 19, description: 'Fast delivery' },
    { id: '1hour', label: '1 Hour', fee: 9, description: 'Regular delivery' }
  ];
  
  const paymentMethods = [
    { id: 'cod', label: 'Cash on Delivery', icon: '💵' },
    { id: 'upi', label: 'UPI Payment', icon: '📱' },
    { id: 'card', label: 'Card Payment', icon: '💳' },
    { id: 'wallet', label: 'Digital Wallet', icon: '👛' }
  ];
  
  const selectedSlot = deliverySlots.find(slot => slot.id === deliverySlot);
  const finalAmount = totalAmount + selectedSlot.fee;
  
  const handlePlaceOrder = async () => {
    if (!user?.phone) {
      showNotification('Please login to place order', 'error');
      return;
    }
    
    if (cartItems.length === 0) {
      showNotification('Your cart is empty', 'error');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      // Create order via API
      const response = await fetch('http://localhost:8000/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_phone: user.phone,
          items: cartItems.map(item => ({
            id: item.id,
            name: item.name,
            quantity: item.quantity,
            price: item.price
          })),
          total_amount: finalAmount,
          delivery_address: {
            title: 'Current Location',
            address_line1: location?.address || 'Delhi, India',
            city: 'Delhi',
            state: 'Delhi',
            pin_code: '110001'
          }
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        // Create order in tracking context for real-time updates
        const trackingOrder = createOrder({
          items: cartItems,
          totalAmount: finalAmount,
          deliveryAddress: location?.address || 'Delhi, India',
          paymentMethod,
          deliverySlot: selectedSlot.label
        });
        
        // Clear cart and close modal
        clearCart();
        setShowCheckout(false);
        
        // Show success notification
        showNotification(`Order placed successfully! Order ID: ${result.data.order_id}`, 'success');
        
        // Redirect to tracking page
        navigate(`/track/${result.data.order_id}`);
        
      } else {
        throw new Error(result.message || 'Failed to place order');
      }
      
    } catch (error) {
      console.error('Place order error:', error);
      showNotification('Failed to place order. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };
  
  if (!showCheckout) return null;
  
  return (
    <Modal 
      isOpen={showCheckout}
      onClose={() => setShowCheckout(false)}
      title="Checkout"
    >
      <div className="max-w-2xl mx-auto">
        {/* Order Summary */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Order Summary</h3>
          <div className="space-y-2">
            {cartItems.map(item => (
              <div key={item.id} className="flex justify-between items-center py-2 border-b">
                <div className="flex items-center">
                  <img 
                    src={item.image} 
                    alt={item.name}
                    className="w-10 h-10 rounded-lg mr-3"
                  />
                  <div>
                    <div className="font-medium">{item.name}</div>
                    <div className="text-sm text-gray-600">{item.quantity} × ₹{item.price}</div>
                  </div>
                </div>
                <div className="font-semibold">₹{(item.quantity * item.price).toFixed(2)}</div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Delivery Slots */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Delivery Time</h3>
          <div className="space-y-2">
            {deliverySlots.map(slot => (
              <label key={slot.id} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="deliverySlot"
                  value={slot.id}
                  checked={deliverySlot === slot.id}
                  onChange={(e) => setDeliverySlot(e.target.value)}
                  className="mr-3"
                />
                <div className="flex-grow">
                  <div className="font-medium">{slot.label}</div>
                  <div className="text-sm text-gray-600">{slot.description}</div>
                </div>
                <div className="text-right">
                  <div className="font-semibold">₹{slot.fee}</div>
                  <div className="text-xs text-gray-500">delivery fee</div>
                </div>
              </label>
            ))}
          </div>
        </div>
        
        {/* Payment Methods */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3">Payment Method</h3>
          <div className="grid grid-cols-2 gap-3">
            {paymentMethods.map(method => (
              <label key={method.id} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method.id}
                  checked={paymentMethod === method.id}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mr-3"
                />
                <span className="text-xl mr-2">{method.icon}</span>
                <span className="font-medium">{method.label}</span>
              </label>
            ))}
          </div>
        </div>
        
        {/* Delivery Address */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Delivery Address</h3>
          <div className="text-gray-700">
            📍 {location?.address || 'Delhi, India'}
          </div>
          <button className="text-green-600 text-sm mt-1 hover:underline">
            Change Address
          </button>
        </div>
        
        {/* Price Breakdown */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Items Total ({cartItems.length} items)</span>
              <span>₹{totalAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery Fee ({selectedSlot.label})</span>
              <span>₹{selectedSlot.fee.toFixed(2)}</span>
            </div>
            <div className="border-t pt-2 flex justify-between font-bold text-lg">
              <span>Total Amount</span>
              <span>₹{finalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>
        
        {/* Place Order Button */}
        <button
          onClick={handlePlaceOrder}
          disabled={isProcessing}
          className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing Order...
            </div>
          ) : (
            `Place Order - ₹${finalAmount.toFixed(2)}`
          )}
        </button>
        
        {/* Terms */}
        <div className="mt-4 text-xs text-gray-600 text-center">
          By placing this order, you agree to our Terms of Service and Privacy Policy.
          Expected delivery in {selectedSlot.label.toLowerCase()}.
        </div>
      </div>
    </Modal>
  );
};

export default CheckoutModal;
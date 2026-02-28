import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { toast } from 'react-hot-toast';
import { CreditCardIcon, ShoppingBagIcon, TicketIcon, ArrowLeftIcon, MapPinIcon } from '@heroicons/react/24/outline';

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    paymentMethod: 'cod'
  });
  
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  
  // Payment modal states
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });
  const [upiDetails, setUpiDetails] = useState({
    provider: '',
    upiId: ''
  });
  
  // Available coupons
  const coupons = {
    'FIRST10': { type: 'percentage', value: 10, minOrder: 0, description: '10% off on first order' },
    'SAVE20': { type: 'percentage', value: 20, minOrder: 200, description: '20% off on orders above ₹200' },
    'FLAT50': { type: 'flat', value: 50, minOrder: 500, description: 'Flat ₹50 off on orders above ₹500' },
    'MEGA100': { type: 'flat', value: 100, minOrder: 1000, description: 'Flat ₹100 off on orders above ₹1000' }
  };

  // Use totalPrice from context
  const subtotal = totalPrice;
  const deliveryFee = subtotal > 300 ? 0 : 40; // Free delivery above ₹300
  const taxes = subtotal * 0.05;
  
  // Calculate discount
  let discount = 0;
  if (appliedCoupon) {
    const coupon = coupons[appliedCoupon];
    if (coupon.type === 'percentage') {
      discount = (subtotal * coupon.value) / 100;
    } else {
      discount = coupon.value;
    }
  }
  
  const total = subtotal + deliveryFee + taxes - discount;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const applyCoupon = () => {
    const code = couponCode.toUpperCase();
    setCouponError('');
    
    if (!coupons[code]) {
      setCouponError('Invalid coupon code');
      return;
    }
    
    const coupon = coupons[code];
    if (subtotal < coupon.minOrder) {
      setCouponError(`Minimum order of ₹${coupon.minOrder} required for this coupon`);
      return;
    }
    
    setAppliedCoupon(code);
    setCouponCode('');
    toast.success(`Coupon "${code}" applied successfully!`);
  };
  
  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponError('');
    toast.success('Coupon removed');
  };

  const handleUseCurrentLocation = () => {
    if ("geolocation" in navigator) {
      toast.loading('Getting your location...');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          // Use reverse geocoding API with English language preference
          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=en`)
            .then(res => res.json())
            .then(data => {
              const address = data.display_name || `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`;
              setFormData(prev => ({
                ...prev,
                address: address
              }));
              toast.dismiss();
              toast.success('Location added successfully!');
            })
            .catch(() => {
              setFormData(prev => ({
                ...prev,
                address: `Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`
              }));
              toast.dismiss();
              toast.success('Coordinates added successfully!');
            });
        },
        (error) => {
          toast.dismiss();
          toast.error('Unable to get your location. Please enter manually.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.name || !formData.phone || !formData.address) {
      toast.error('Please fill all required fields');
      return;
    }
    
    // Check payment method and show appropriate modal
    if (formData.paymentMethod === 'card') {
      setShowPaymentModal(true);
    } else if (formData.paymentMethod === 'upi') {
      setShowPaymentModal(true);
    } else {
      // COD - place order directly
      placeOrder();
    }
  };

  const placeOrder = () => {
    // Save order to localStorage
    const order = {
      id: `ORD${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toLocaleDateString(),
      status: 'Packing',
      total: total,
      placedTime: new Date(),
      items: items.map(item => ({
        name: item.name,
        quantity: item.quantity,
        price: item.price
      })),
      timeline: [
        { status: 'Packing', time: 2, completed: false },
        { status: 'On the Way', time: 8, completed: false },
        { status: 'Delivered', time: 0, completed: false }
      ],
      address: formData.address,
      paymentMethod: formData.paymentMethod === 'cod' ? 'Cash on Delivery' : 
                     formData.paymentMethod === 'card' ? 'Credit/Debit Card' : 'UPI'
    };
    
    // Save order
    const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    existingOrders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(existingOrders));
    
    // Save address
    const existingAddresses = JSON.parse(localStorage.getItem('addresses') || '[]');
    if (!existingAddresses.includes(formData.address)) {
      existingAddresses.push(formData.address);
      localStorage.setItem('addresses', JSON.stringify(existingAddresses));
    }
    
    toast.success('🎉 Payment Successful! Your order is getting ready!');
    setShowPaymentModal(false);
    clearCart();
    setTimeout(() => {
      navigate('/profile?tab=orders');
    }, 2000);
  };

  const handleCardPayment = () => {
    if (!cardDetails.cardNumber || !cardDetails.cardName || !cardDetails.expiryDate || !cardDetails.cvv) {
      toast.error('Please fill all card details');
      return;
    }
    placeOrder();
  };

  const handleUPIPayment = () => {
    if (!upiDetails.provider || !upiDetails.upiId) {
      toast.error('Please select provider and enter UPI ID');
      return;
    }
    placeOrder();
  };

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-primary hover:text-primary-dark mb-6 transition-colors"
      >
        <ArrowLeftIcon className="w-5 h-5" />
        <span>Back</span>
      </button>
      
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-2/3">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Delivery Information</h2>
            
            <div className="mb-4">
              <label htmlFor="name" className="block text-gray-700 mb-2">Full Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            
            <div className="mb-4">
              <label htmlFor="phone" className="block text-gray-700 mb-2">Phone Number *</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label htmlFor="address" className="block text-gray-700">Delivery Address *</label>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="flex items-center gap-1 text-sm text-primary hover:text-primary-dark transition-colors"
                >
                  <MapPinIcon className="w-4 h-4" />
                  Use Current Location
                </button>
              </div>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                rows="3"
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              ></textarea>
            </div>
            
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            
            <div className="mb-6 space-y-3">
              <div className="flex items-center p-3 border rounded-lg hover:border-primary cursor-pointer transition-colors">
                <input
                  type="radio"
                  id="cod"
                  name="paymentMethod"
                  value="cod"
                  checked={formData.paymentMethod === 'cod'}
                  onChange={handleChange}
                  className="mr-3 h-4 w-4 text-primary"
                />
                <label htmlFor="cod" className="flex-1 cursor-pointer">Cash on Delivery</label>
                <span className="text-sm text-gray-500">Pay when you receive</span>
              </div>
              
              <div className="flex items-center p-3 border rounded-lg hover:border-primary cursor-pointer transition-colors">
                <input
                  type="radio"
                  id="card"
                  name="paymentMethod"
                  value="card"
                  checked={formData.paymentMethod === 'card'}
                  onChange={handleChange}
                  className="mr-3 h-4 w-4 text-primary"
                />
                <label htmlFor="card" className="flex-1 cursor-pointer">Credit/Debit Card</label>
                <CreditCardIcon className="h-5 w-5 text-gray-500" />
              </div>
              
              <div className="flex items-center p-3 border rounded-lg hover:border-primary cursor-pointer transition-colors">
                <input
                  type="radio"
                  id="upi"
                  name="paymentMethod"
                  value="upi"
                  checked={formData.paymentMethod === 'upi'}
                  onChange={handleChange}
                  className="mr-3 h-4 w-4 text-primary"
                />
                <label htmlFor="upi" className="flex-1 cursor-pointer">UPI</label>
                <span className="text-sm text-gray-500">Pay via UPI apps</span>
              </div>
            </div>
            
            <button
              type="submit"
              className="w-full bg-primary text-white py-3 rounded-lg font-medium hover:bg-primary-dark transition-colors flex items-center justify-center"
            >
              <ShoppingBagIcon className="h-5 w-5 mr-2" />
              Place Order
            </button>
          </form>
        </div>
        
        <div className="md:w-1/3">
          <div className="bg-gray-50 p-6 rounded-lg sticky top-4">
            <div className="flex items-center mb-4">
              <ShoppingBagIcon className="h-6 w-6 text-primary mr-2" />
              <h2 className="text-xl font-bold">Order Summary</h2>
            </div>
            
            <div className="max-h-60 overflow-y-auto mb-4 space-y-3">
              {items.map((item) => (
                <div key={item.id} className="flex items-center border-b pb-2">
                  <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0 mr-3">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.quantity} × ₹{Math.round(item.price)}</p>
                  </div>
                  <p className="font-medium">₹{Math.round(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
            
            {/* Coupon Section */}
            <div className="mb-4 pb-4 border-b">
              <div className="flex items-center gap-2 mb-2">
                <TicketIcon className="h-5 w-5 text-primary" />
                <span className="font-medium">Have a Coupon?</span>
              </div>
              
              {appliedCoupon ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-green-700">{appliedCoupon}</span>
                    <button
                      onClick={removeCoupon}
                      className="text-red-500 hover:text-red-700 text-sm font-medium"
                    >
                      Remove
                    </button>
                  </div>
                  <p className="text-sm text-green-600">
                    You saved ₹{Math.round(discount)}!
                  </p>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="Enter coupon code"
                      className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary text-sm"
                    />
                    <button
                      onClick={applyCoupon}
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors text-sm font-medium"
                    >
                      Apply
                    </button>
                  </div>
                  
                  {couponError && (
                    <p className="text-red-500 text-xs mb-2">{couponError}</p>
                  )}
                  
                  {/* Available Coupons */}
                  <div className="space-y-2">
                    <p className="text-xs text-gray-500 font-medium">Available Coupons:</p>
                    {Object.entries(coupons).map(([code, coupon]) => (
                      <div
                        key={code}
                        onClick={() => {
                          setCouponCode(code);
                          applyCoupon();
                        }}
                        className="bg-yellow-50 border border-yellow-200 rounded p-2 cursor-pointer hover:bg-yellow-100 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-xs text-primary">{code}</span>
                          <span className="text-xs text-green-600 font-medium">
                            {coupon.type === 'percentage' ? `${coupon.value}% OFF` : `₹${coupon.value} OFF`}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">
                          {coupon.minOrder > 0 ? `Min order: ₹${coupon.minOrder}` : 'No minimum'}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            <div className="border-b pb-4 mb-4">
              <div className="flex justify-between mb-2">
                <span>Subtotal</span>
                <span>₹{Math.round(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between mb-2 text-green-600">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-₹{Math.round(discount)}</span>
                </div>
              )}
              <div className="flex justify-between mb-2">
                <span>Delivery Fee</span>
                <span className={subtotal >= 300 ? 'line-through text-gray-400' : ''}>
                  ₹{deliveryFee}
                </span>
                {subtotal >= 300 && (
                  <span className="text-green-600 ml-2">FREE</span>
                )}
              </div>
              <div className="flex justify-between">
                <span>Taxes</span>
                <span>₹{Math.round(taxes)}</span>
              </div>
            </div>
            
            {subtotal >= 300 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-2 mb-4">
                <p className="text-xs text-green-700 text-center">
                  🎉 You saved ₹40 on delivery!
                </p>
              </div>
            )}
            
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>₹{Math.round(total)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            {formData.paymentMethod === 'card' ? (
              <>
                <h3 className="text-xl font-bold mb-4">Enter Card Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Card Number</label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      value={cardDetails.cardNumber}
                      onChange={(e) => setCardDetails({...cardDetails, cardNumber: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="JOHN DOE"
                      value={cardDetails.cardName}
                      onChange={(e) => setCardDetails({...cardDetails, cardName: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength="5"
                        value={cardDetails.expiryDate}
                        onChange={(e) => setCardDetails({...cardDetails, expiryDate: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">CVV</label>
                      <input
                        type="text"
                        placeholder="123"
                        maxLength="3"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({...cardDetails, cvv: e.target.value})}
                        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCardPayment}
                      className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      Pay ₹{Math.round(total)}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-xl font-bold mb-4">UPI Payment</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Select Provider</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setUpiDetails({...upiDetails, provider: 'PhonePe'})}
                        className={`p-4 border-2 rounded-lg transition-all ${
                          upiDetails.provider === 'PhonePe' 
                            ? 'border-purple-500 bg-purple-50' 
                            : 'border-gray-200 hover:border-purple-300'
                        }`}
                      >
                        <div className="text-center">
                          <p className="font-bold text-purple-600">PhonePe</p>
                        </div>
                      </button>
                      <button
                        onClick={() => setUpiDetails({...upiDetails, provider: 'Paytm'})}
                        className={`p-4 border-2 rounded-lg transition-all ${
                          upiDetails.provider === 'Paytm' 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-blue-300'
                        }`}
                      >
                        <div className="text-center">
                          <p className="font-bold text-blue-600">Paytm</p>
                        </div>
                      </button>
                      <button
                        onClick={() => setUpiDetails({...upiDetails, provider: 'Google Pay'})}
                        className={`p-4 border-2 rounded-lg transition-all ${
                          upiDetails.provider === 'Google Pay' 
                            ? 'border-green-500 bg-green-50' 
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="text-center">
                          <p className="font-bold text-green-600">Google Pay</p>
                        </div>
                      </button>
                      <button
                        onClick={() => setUpiDetails({...upiDetails, provider: 'Other'})}
                        className={`p-4 border-2 rounded-lg transition-all ${
                          upiDetails.provider === 'Other' 
                            ? 'border-gray-500 bg-gray-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-center">
                          <p className="font-bold text-gray-600">Other</p>
                        </div>
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">UPI ID</label>
                    <input
                      type="text"
                      placeholder="yourname@upi"
                      value={upiDetails.upiId}
                      onChange={(e) => setUpiDetails({...upiDetails, upiId: e.target.value})}
                      className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => setShowPaymentModal(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleUPIPayment}
                      className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark"
                    >
                      Pay ₹{Math.round(total)}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
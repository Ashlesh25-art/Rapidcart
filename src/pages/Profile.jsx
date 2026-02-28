import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
// import { useLocation, useSearchParams } from 'react-router-dom'; // Removed react-router-dom
// import useAuth from '../hooks/useAuth'; // Removed import
import { 
  UserCircleIcon, 
  ClipboardDocumentListIcon, 
  MapPinIcon, 
  HeartIcon, 
  ArrowRightOnRectangleIcon, 
  ArrowLeftIcon, 
  Cog6ToothIcon,
  QuestionMarkCircleIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon, TruckIcon, ClockIcon } from '@heroicons/react/24/solid'; // <-- Added for OrdersPanel
import PushNotifications from '../components/notifications/PushNotifications';

// ====================================================================
// START: Mocks for missing components and hooks to make file standalone
// ====================================================================

// --- Mock for 'react-hot-toast' (used by OrdersPanel) ---
const toast = {
  success: (message) => {
    console.log(`Toast Success: ${message}`);
    alert(`✅ ${message}`); // Visual feedback for user
  },
  error: (message) => {
    console.error(`Toast Error: ${message}`);
    alert(`❌ ${message}`); // Visual feedback for user
  }
};

// --- Real OrdersPanel Component (Moved inside this file) ---
const OrdersPanel = () => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [showAllOrders, setShowAllOrders] = useState(false); // New state for view all orders
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({ cardNumber: '', cardName: '', expiryDate: '', cvv: '' });
  const [upiDetails, setUpiDetails] = useState({ provider: '', upiId: '' });

  // Load orders from localStorage
  useEffect(() => {
    // Mock orders if none are found, for demonstration
    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    if (savedOrders.length === 0) {
      const mockOrders = [
        {
          id: '1001',
          date: new Date(Date.now() - 86400000 * 2).toLocaleDateString(), // 2 days ago
          total: 1299.50,
          status: 'Delivered',
          paymentMethod: 'Credit/Debit Card',
          placedTime: new Date(Date.now() - 86400000 * 2),
          items: [
            { name: 'Mock Item 1', quantity: 2, price: 299.75 },
            { name: 'Mock Item 2', quantity: 1, price: 700.00 }
          ],
          timeline: [
            { status: 'Packing', completed: true, time: 2 },
            { status: 'On the Way', completed: true, time: 8 },
            { status: 'Delivered', completed: true, time: 0 }
          ]
        },
        {
          id: '1002',
          date: new Date().toLocaleDateString(), // Today
          total: 450.00,
          status: 'Packing',
          paymentMethod: 'Cash on Delivery',
          placedTime: new Date(Date.now() - 600000), // 10 minutes ago
          items: [
            { name: 'Mock Item 3', quantity: 1, price: 450.00 }
          ],
          timeline: [
            { status: 'Packing', completed: false, time: 2 },
            { status: 'On the Way', completed: false, time: 8 },
            { status: 'Delivered', completed: false, time: 0 }
          ]
        },
      ];
      setOrders(mockOrders);
      localStorage.setItem('orders', JSON.stringify(mockOrders));
    } else {
      // Update order timeline based on real time
      const updatedOrders = savedOrders.map(order => {
        if (order.placedTime && order.status !== 'Delivered' && order.status !== 'Cancelled') {
          const placedTime = new Date(order.placedTime);
          const now = new Date();
          const minutesSincePlaced = Math.floor((now - placedTime) / (1000 * 60));
          
          let updatedOrder = { ...order };
          
          // Update status and timeline based on time elapsed
          if (minutesSincePlaced >= 2 && order.status === 'Packing') {
            updatedOrder.status = 'On the Way';
            updatedOrder.timeline = order.timeline.map(step => 
              step.status === 'Packing' ? { ...step, completed: true } : step
            );
          }
          
          if (minutesSincePlaced >= 10 && order.status === 'On the Way') {
            updatedOrder.status = 'Delivered';
            updatedOrder.timeline = order.timeline.map(step => ({ ...step, completed: true }));
          }
          
          return updatedOrder;
        }
        return order;
      });
      
      setOrders(updatedOrders);
      // Save updated orders back to localStorage
      localStorage.setItem('orders', JSON.stringify(updatedOrders));
    }
  }, []);

  const handleCancelOrder = (orderId) => {
    setCancellingOrder(orderId);
  };

  const confirmCancelOrder = (orderId) => {
    // Update order status in localStorage
    const updatedOrders = orders.map(order =>
      order.id === orderId ? { ...order, status: 'Cancelled', cancelledAt: new Date().toISOString() } : order
    );
    setOrders(updatedOrders);
    localStorage.setItem('orders', JSON.stringify(updatedOrders));

    toast.success(`Order ${orderId} cancelled successfully!`);
    setCancellingOrder(null);
  };

  const handlePayNow = (order) => {
    setPaymentOrder(order);
    setShowPaymentModal(true);
    setPaymentMethod('card');
    setCardDetails({ cardNumber: '', cardName: '', expiryDate: '', cvv: '' });
    setUpiDetails({ provider: '', upiId: '' });
  };

  const handleCardPayment = () => {
    if (!cardDetails.cardNumber || !cardDetails.cardName || !cardDetails.expiryDate || !cardDetails.cvv) {
      toast.error('Please fill all card details');
      return;
    }
    completePayment('Credit/Debit Card');
  };

  const handleUPIPayment = () => {
    if (!upiDetails.provider || !upiDetails.upiId) {
      toast.error('Please select provider and enter UPI ID');
      return;
    }
    completePayment(upiDetails.provider + ' UPI');
  };

  const completePayment = (method) => {
    const updatedOrders = orders.map(order =>
      order.id === paymentOrder.id ? { ...order, status: 'Paid', paymentMethod: method, paidAt: new Date().toISOString() } : order
    );
    setOrders(updatedOrders);
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
    toast.success('Payment Successful!');
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Packing':
        return <ClockIcon className="w-5 h-5 text-blue-500" />;
      case 'On the Way':
        return <TruckIcon className="w-5 h-5 text-yellow-500" />;
      case 'Delivered':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-8">
        <h3 className="text-xl font-medium mb-2">No Orders Yet</h3>
        <p className="text-gray-600">You haven't placed any orders yet.</p>
      </div>
    );
  }

  // Get orders to display (all or just first one)
  const ordersToShow = showAllOrders ? orders : orders.slice(0, 1);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Your Orders</h2>
      <div className="space-y-6">
        {ordersToShow.map((order, index) => (
          <div key={order.id} className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 p-4 flex justify-between items-center border-b">
              <div className="flex items-center gap-4">
                {/* View All Orders button - only show on first order when not showing all */}
                {index === 0 && !showAllOrders && orders.length > 1 && (
                  <button
                    onClick={() => setShowAllOrders(true)}
                    className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-all font-medium text-sm flex items-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                    View All Orders
                  </button>
                )}
                <div>
                  <p className="font-medium">Order #{order.id}</p>
                  <p className="text-sm text-gray-600">Placed on {order.date}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`inline-block px-3 py-1 rounded-full text-sm ${
                  order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                  order.status === 'On the Way' ? 'bg-yellow-100 text-yellow-800' :
                  order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                  order.status === 'Paid' ? 'bg-green-100 text-green-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {order.status}
                </span>
                <p className="font-medium mt-1">₹{Math.round(order.total)}</p>
              </div>
            </div>
            {/* Show cancellation details if cancelled */}
            {order.status === 'Cancelled' && order.cancelledAt && (
              <div className="p-4 bg-red-50 border-b border-red-200">
                <p className="text-sm text-red-800">
                  <strong>Cancelled Successfully!</strong> on {new Date(order.cancelledAt).toLocaleString()}
                </p>
                <p className="text-xs text-red-600 mt-1">
                  Cancellation Details: Your order has been cancelled and any payment will be refunded within 5-7 business days.
                </p>
              </div>
            )}
            {/* Order Timeline - Only show if not cancelled */}
            {order.status !== 'Cancelled' && order.timeline && (
              <div className="p-4 bg-gray-50 border-b">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Order Progress</h4>
                <div className="flex items-center justify-between relative">
                  {/* Progress line */}
                  <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{
                        width: order.status === 'Delivered' ? '100%' :
                               order.status === 'On the Way' ? '50%' : '25%'
                      }}
                    ></div>
                  </div>
                  {order.timeline.map((step, index) => (
                    <div key={index} className="flex flex-col items-center relative z-10" style={{ flex: 1 }}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                        step.completed ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'
                      }`}>
                        {getStatusIcon(step.status)}
                      </div>
                      <p className={`text-xs font-medium text-center ${
                        step.completed ? 'text-gray-800' : 'text-gray-500'
                      }`}>
                        {step.status}
                      </p>
                      {step.time > 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          {step.time} mins
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="p-4">
              <h3 className="font-medium mb-2">Items</h3>
              <ul className="divide-y">
                {order.items.map((item, index) => (
                  <li key={index} className="py-2 flex justify-between">
                    <div>
                      <p>{item.name}</p>
                      <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                    </div>
                    <p className="font-medium">₹{Math.round(item.price)}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between items-center">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedOrder(order.id === selectedOrder ? null : order.id)}
                    className="text-primary hover:text-primary-dark text-sm font-medium"
                  >
                    {selectedOrder === order.id ? 'Hide' : 'View'} Details
                  </button>
                  {order.status !== 'Delivered' && order.status !== 'Cancelled' && (
                    <React.Fragment>
                      <button
                        onClick={() => handleCancelOrder(order.id)}
                        className="text-red-600 hover:text-red-700 text-sm font-medium"
                      >
                        Cancel Order
                      </button>
                      {/* Only show Pay Now for Cash on Delivery orders */}
                      {(order.paymentMethod === 'Cash on Delivery' || order.paymentMethod === 'COD') && order.status !== 'Paid' && (
                        <button
                          onClick={() => handlePayNow(order)}
                          className="text-green-600 hover:text-green-700 text-sm font-medium ml-2"
                        >
                          Pay Now
                        </button>
                      )}
                    </React.Fragment>
                  )}
                </div>
              </div>
              {/* Order Details Modal */}
              {selectedOrder === order.id && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-semibold mb-3">Order Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order ID:</span>
                      <span className="font-medium">{order.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Order Date:</span>
                      <span className="font-medium">{order.date}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="font-medium">{order.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Amount:</span>
                      <span className="font-medium">₹{Math.round(order.total)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="font-medium">{order.paymentMethod || 'Cash on Delivery'}</span>
                    </div>
                  </div>
                </div>
              )}
              {/* Cancel Confirmation */}
              {cancellingOrder === order.id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <h3 className="text-lg font-semibold mb-4">Cancel Order?</h3>
                    <p className="text-gray-600 mb-6">
                      Are you sure you want to cancel order #{order.id}? This action cannot be undone.
                    </p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setCancellingOrder(null)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        No, Keep Order
                      </button>
                      <button
                        onClick={() => confirmCancelOrder(order.id)}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Yes, Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Show Less button when viewing all orders */}
        {showAllOrders && orders.length > 1 && (
          <div className="text-center pt-4">
            <button
              onClick={() => setShowAllOrders(false)}
              className="bg-gray-500 text-white px-6 py-2 rounded-lg hover:bg-gray-600 transition-all font-medium text-sm flex items-center gap-2 mx-auto"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
              </svg>
              Show Less
            </button>
          </div>
        )}
      </div>
      {/* Payment Modal */}
      {showPaymentModal && paymentOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Pay for Order #{paymentOrder.id}</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Select Payment Method</label>
              <div className="flex gap-4 mb-2">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`px-4 py-2 rounded-lg border-2 font-medium ${paymentMethod === 'card' ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white text-gray-700'}`}
                >
                  Credit/Debit Card
                </button>
                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`px-4 py-2 rounded-lg border-2 font-medium ${paymentMethod === 'upi' ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white text-gray-700'}`}
                >
                  UPI
                </button>
              </div>
            </div>
            {paymentMethod === 'card' ? (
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
                    Pay ₹{Math.round(paymentOrder.total)}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Select UPI App</label>
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <button
                      onClick={() => setUpiDetails({...upiDetails, provider: 'PhonePe'})}
                      className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'PhonePe' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'}`}
                    >
                      <div className="text-center">
                        <p className="font-bold text-purple-600">PhonePe</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setUpiDetails({...upiDetails, provider: 'Google Pay'})}
                      className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'Google Pay' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}
                    >
                      <div className="text-center">
                        <p className="font-bold text-green-600">Google Pay</p>
                      </div>
                    </button>
                    <button
                      onClick={() => setUpiDetails({...upiDetails, provider: 'Other'})}
                      className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'Other' ? 'border-gray-500 bg-gray-50' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <div className="text-center">
                        <p className="font-bold text-gray-600">Other</p>
                      </div>
                    </button>
                  </div>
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
                    Pay ₹{Math.round(paymentOrder.total)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};


/**
 * Mock Authentication Hook
 * Provides a dummy user and auth status.
 */
const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(true);

  // Try to get user from localStorage, or use a default
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        return JSON.parse(storedUser);
      }
    } catch (error) {
      console.error("Error parsing user from localStorage", error);
    }
    // Default user if nothing in localStorage or parsing fails
    return {
      name: 'S Ashlesh',
      email: 's.ashlesh@example.com',
      phone: '8951248413'
    };
  });

  // Update localStorage when user changes
  useEffect(() => {
    try {
      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error("Error saving user to localStorage", error);
    }
  }, [user]);


  const logout = () => {
    setIsAuthenticated(false);
    console.log("User logged out");
  };

  // This function mimics saving the profile
  const updateUser = (newProfileData) => {
    setUser(prevUser => ({
      ...prevUser,
      ...newProfileData
    }));
  };

  return { user, isAuthenticated, logout, updateUser };
};


/**
 * AddressesPanel Component - Shows saved addresses
 */
const AddressesPanel = () => {
  const [addresses, setAddresses] = useState(() => {
    return JSON.parse(localStorage.getItem('addresses') || '[]');
  });
  const [newAddress, setNewAddress] = useState('');
  const [isAddingAddress, setIsAddingAddress] = useState(false);

  const addAddress = () => {
    if (!newAddress.trim()) {
      toast.error('Please enter a valid address');
      return;
    }
    
    const updatedAddresses = [...addresses, newAddress.trim()];
    setAddresses(updatedAddresses);
    localStorage.setItem('addresses', JSON.stringify(updatedAddresses));
    setNewAddress('');
    setIsAddingAddress(false);
    toast.success('Address added successfully!');
  };

  const removeAddress = (index) => {
    const updatedAddresses = addresses.filter((_, i) => i !== index);
    setAddresses(updatedAddresses);
    localStorage.setItem('addresses', JSON.stringify(updatedAddresses));
    toast.success('Address removed successfully!');
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Saved Addresses</h2>
        <button
          onClick={() => setIsAddingAddress(true)}
          className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-all font-medium"
        >
          Add Address
        </button>
      </div>

      {isAddingAddress && (
        <div className="bg-gray-50 p-4 rounded-lg border">
          <textarea
            value={newAddress}
            onChange={(e) => setNewAddress(e.target.value)}
            placeholder="Enter your complete address..."
            className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            rows={3}
          />
          <div className="flex gap-2 mt-3">
            <button
              onClick={addAddress}
              className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all"
            >
              Save Address
            </button>
            <button
              onClick={() => {
                setIsAddingAddress(false);
                setNewAddress('');
              }}
              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-all"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="text-center text-gray-500 p-8 bg-gray-50 rounded-lg">
          <MapPinIcon className="w-16 h-16 mx-auto text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-700 mt-4">No Saved Addresses</h3>
          <p className="mt-1">Your saved addresses from orders will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address, index) => (
            <div key={index} className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPinIcon className="w-5 h-5 text-orange-500" />
                    <span className="font-semibold text-gray-900">Address {index + 1}</span>
                  </div>
                  <p className="text-gray-700">{address}</p>
                </div>
                <button
                  onClick={() => removeAddress(index)}
                  className="text-red-500 hover:text-red-700 ml-2 p-1"
                  title="Remove address"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
};

/**
 * Mock WishlistPanel Component
 */
const WishlistPanel = () => (
  <div className="text-center text-gray-500 p-8">
    <HeartIcon className="w-16 h-16 mx-auto text-gray-300" />
    <h3 className="text-lg font-semibold text-gray-700 mt-4">Wishlist</h3>
    <p className="mt-1">Your wishlisted items will appear here.</p>
  </div>
);

// Mock react-router-dom hooks
const useLocation = () => {
  // This is a simplified mock.
  // We'll primarily use URL search params.
  return {
    state: null,
    pathname: '/profile'
  };
};

const useSearchParams = () => {
  const getParams = () => new URLSearchParams(window.location.search);

  const [params, setParams] = useState(getParams());

  // Listen to hash changes as a fallback for router nav
  useEffect(() => {
    const handleHashChange = () => {
      setParams(getParams());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return [params];
};

// ==================================================================
// END: Mocks for missing components and hooks
// ==================================================================


export default function ProfilePage() {
  const { user, isAuthenticated, logout, updateUser } = useAuth(); // Use mock hook
  const navigate = useNavigate(); // Use React Router hook
  const location = useLocation(); // Use mock hook
  const [searchParams] = useSearchParams(); // Use mock hook

  const getTabFromURL = () => {
    const params = new URLSearchParams(window.location.search);
    return params.get('tab') || 'profile';
  };

  const [activeTab, setActiveTab] = useState(getTabFromURL());

  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || ''
  });

  // Notification preferences state
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notificationPreferences');
    return saved ? JSON.parse(saved) : {
      orderUpdates: true,
      promotionalOffers: true,
      newProducts: false
    };
  });

  // Theme state
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved || 'Light Mode';
  });

  // Save notification preferences to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('notificationPreferences', JSON.stringify(notifications));
  }, [notifications]);

  // Save theme to localStorage and apply it
  useEffect(() => {
    localStorage.setItem('theme', theme);
    // Apply theme to document
    if (theme === 'Dark Mode') {
      document.documentElement.classList.add('dark');
      document.body.style.backgroundColor = '#1f2937';
      document.body.style.color = '#f9fafb';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.backgroundColor = '#ffffff';
      document.body.style.color = '#111827';
    }
  }, [theme]);

  // Notification toggle handlers
  const handleNotificationToggle = (type) => {
    setNotifications(prev => {
      const newState = {
        ...prev,
        [type]: !prev[type]
      };
      // Show immediate visual feedback
      const statusText = !prev[type] ? 'ENABLED ✅' : 'DISABLED ❌';
      const typeText = type.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      toast.success(`${typeText} ${statusText}`);
      return newState;
    });
  };

  useEffect(() => {
    if (user) {
      setEditedProfile({
        name: user.name,
        email: user.email,
        phone: user.phone
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setEditedProfile(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSaveProfile = () => {
    updateUser(editedProfile); // Use the updateUser function from the mock hook
    setIsEditing(false);
    // window.location.reload(); // No longer needed as state will update
  };

  const handleCancelEdit = () => {
    setEditedProfile({
      name: user.name,
      email: user.email,
      phone: user.phone
    });
    setIsEditing(false);
  };

  // Effect to sync tab state with URL
  useEffect(() => {
    const currentTab = getTabFromURL();
    if (currentTab !== activeTab) {
      setActiveTab(currentTab);
    }

    // Also listen for browser back/forward navigation
    const handlePopState = () => {
      setActiveTab(getTabFromURL());
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [activeTab]);


  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto bg-white rounded-lg p-12 shadow border">
          <div className="w-24 h-24 mx-auto mb-6 bg-orange-500 rounded-full flex items-center justify-center">
            <UserCircleIcon className="w-16 h-16 text-white" />
          </div>
          <h1 className="text-3xl font-bold mb-4 text-gray-900">Please Login</h1>
          <p className="text-gray-600 mb-6">You need to log in to view your profile.</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    // navigate('/', { replace: true }); // Simple redirect
    window.location.search = ''; // Go to base page
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    // Update URL query parameter
    const url = new URL(window.location);
    url.searchParams.set('tab', tab);
    window.history.pushState({}, '', url);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return (
          <div className="space-y-6">
            {/* Profile Header Card */}
            <div className="bg-white p-8 rounded-2xl shadow-xl border border-gray-100 relative overflow-hidden">
              {/* Subtle gradient overlay */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 to-pink-500"></div>
              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg border-2 border-white relative">
                    <span className="text-3xl font-bold relative z-10" style={{color: '#111111 !important', fontWeight: '700', opacity: '1'}}>{user.name.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-1">{user.name}</h2>
                    <p className="text-orange-600 font-semibold text-lg mb-2">InstaMart Premium Member</p>
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-green-500 rounded-full shadow-md border border-green-300"></div>
                      <span className="text-sm text-gray-700 font-semibold">Active Now</span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleTabChange('settings')}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-xl transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 relative z-10"
                  style={{backgroundColor: '#111111 !important', color: '#ffffff !important', opacity: '1'}}
                >
                  <span style={{color: '#ffffff !important', fontWeight: 'bold'}}>Edit Profile</span>
                </button>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <button 
                onClick={() => handleTabChange('orders')}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg hover:border-orange-300 transition-all duration-200 cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <ClipboardDocumentListIcon className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{JSON.parse(localStorage.getItem('orders') || '[]').length}</h3>
                    <p className="text-sm text-gray-500">Total Orders</p>
                  </div>
                </div>
              </button>
              <button 
                onClick={() => handleTabChange('orders')}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg hover:border-orange-300 transition-all duration-200 cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-orange-600 text-xl font-bold">₹</span>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">
                      ₹{JSON.parse(localStorage.getItem('orders') || '[]')
                        .filter(order => order.status === 'Delivered')
                        .reduce((total, order) => total + (order.total || 0), 0)
                        .toFixed(0)}
                    </h3>
                    <p className="text-sm text-gray-500">Total Spent</p>
                  </div>
                </div>
              </button>
              <button 
                onClick={() => handleTabChange('wishlist')}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg hover:border-orange-300 transition-all duration-200 cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <HeartIcon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{JSON.parse(localStorage.getItem('wishlist') || '[]').length}</h3>
                    <p className="text-sm text-gray-500">Wishlist Items</p>
                  </div>
                </div>
              </button>
              <button 
                onClick={() => handleTabChange('addresses')}
                className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg hover:border-orange-300 transition-all duration-200 cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <MapPinIcon className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{JSON.parse(localStorage.getItem('addresses') || '[]').length}</h3>
                    <p className="text-sm text-gray-500">Saved Addresses</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Personal Information */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <UserCircleIcon className="w-6 h-6 text-orange-600" />
                Personal Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-1">Full Name</label>
                    <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                      <p className="text-lg font-medium text-gray-800">{user.name}</p>
                      <CheckCircleIcon className="w-5 h-5 text-green-500" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-1">Email Address</label>
                    <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                      <p className="text-lg font-medium text-gray-800">{user.email}</p>
                      <CheckCircleIcon className="w-5 h-5 text-green-500" />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-1">Phone Number</label>
                    <div className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                      <p className="text-lg font-medium text-gray-800">{user.phone}</p>
                      <CheckCircleIcon className="w-5 h-5 text-green-500" />
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-1">Member Since</label>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-lg font-medium text-gray-800">January 2024</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-1">Account Status</label>
                    <div className="bg-green-50 p-3 rounded-lg flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <p className="text-lg font-medium text-green-800">Active & Verified</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500 block mb-1">Preferred Language</label>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p className="text-lg font-medium text-gray-800">English</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => handleTabChange('orders')}
                  className="flex items-center gap-3 p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all duration-200 border border-blue-200"
                >
                  <ClipboardDocumentListIcon className="w-6 h-6 text-blue-600" />
                  <div className="text-left">
                    <p className="font-medium text-blue-700">View Orders</p>
                    <p className="text-sm text-blue-600">Track your purchases</p>
                  </div>
                </button>
                <button
                  onClick={() => handleTabChange('addresses')}
                  className="flex items-center gap-3 p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-all duration-200 border border-green-200"
                >
                  <MapPinIcon className="w-6 h-6 text-green-600" />
                  <div className="text-left">
                    <p className="font-medium text-green-700">Manage Addresses</p>
                    <p className="text-sm text-green-600">Update delivery locations</p>
                  </div>
                </button>
                <button
                  onClick={() => navigate('/help-support')}
                  className="flex items-center gap-3 p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-all duration-200 border border-purple-200"
                >
                  <QuestionMarkCircleIcon className="w-6 h-6 text-purple-600" />
                  <div className="text-left">
                    <p className="font-medium text-purple-700">Get Help</p>
                    <p className="text-sm text-purple-600">Contact support</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {JSON.parse(localStorage.getItem('orders') || '[]').slice(0, 3).map((order, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                      <TruckIcon className="w-5 h-5 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">Order #{order.id}</p>
                      <p className="text-sm text-gray-500">{order.date} • ₹{Math.round(order.total)} • {order.status}</p>
                    </div>
                    <button
                      onClick={() => handleTabChange('orders')}
                      className="text-orange-600 hover:text-orange-700 text-sm font-medium"
                    >
                      View
                    </button>
                  </div>
                ))}
                {JSON.parse(localStorage.getItem('orders') || '[]').length === 0 && (
                  <div className="text-center py-8">
                    <ClockIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No recent activity</p>
                    <p className="text-sm text-gray-400">Start shopping to see your activity here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      case 'orders':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <OrdersPanel />
          </div>
        );
      case 'addresses':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <AddressesPanel />
          </div>
        );
      case 'wishlist':
        return (
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <WishlistPanel />
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            {/* Profile Settings */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Profile Information</h2>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveProfile}
                      className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                    >
                      Save Changes
                    </button>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Full Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={editedProfile.name}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900"
                    />
                  ) : (
                    <p className="text-lg text-gray-800 bg-gray-50 px-4 py-3 rounded-lg">{user.name}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Email Address</label>
                  {isEditing ? (
                    <input
                      type="email"
                      name="email"
                      value={editedProfile.email}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900"
                    />
                  ) : (
                    <p className="text-lg text-gray-800 bg-gray-50 px-4 py-3 rounded-lg">{user.email}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Phone Number</label>
                  {isEditing ? (
                    <input
                      type="tel"
                      name="phone"
                      value={editedProfile.phone}
                      onChange={handleProfileChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900"
                    />
                  ) : (
                    <p className="text-lg text-gray-800 bg-gray-50 px-4 py-3 rounded-lg">{user.phone}</p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Date of Birth</label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 text-gray-900"
                    placeholder="Select your birth date"
                  />
                </div>
              </div>
            </div>

            {/* Privacy & Security */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">🔒</span>
                Privacy & Security
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h4 className="font-semibold text-gray-900">Two-Factor Authentication</h4>
                    <p className="text-sm text-gray-600">Add extra security to your account</p>
                  </div>
                  <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors text-sm">
                    Enable
                  </button>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h4 className="font-semibold text-gray-900">Change Password</h4>
                    <p className="text-sm text-gray-600">Update your account password</p>
                  </div>
                  <button className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors text-sm">
                    Change
                  </button>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h4 className="font-semibold text-gray-900">Login Sessions</h4>
                    <p className="text-sm text-gray-600">Manage active login sessions</p>
                  </div>
                  <button className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors text-sm">
                    View All
                  </button>
                </div>
                <div className="flex items-center justify-between py-3">
                  <div>
                    <h4 className="font-semibold text-gray-900">Account Privacy</h4>
                    <p className="text-sm text-gray-600">Control who can see your information</p>
                  </div>
                  <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm">
                    <option>Public</option>
                    <option>Private</option>
                    <option>Friends Only</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">🔔</span>
                Notification Preferences
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h4 className="font-semibold text-gray-900">Order Updates</h4>
                    <p className="text-sm text-gray-600">Get notified about your order status</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold ${notifications.orderUpdates ? 'text-orange-600' : 'text-gray-400'}`}>
                      {notifications.orderUpdates ? 'ON' : 'OFF'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={notifications.orderUpdates}
                        onChange={() => handleNotificationToggle('orderUpdates')}
                      />
                      <div className="w-14 h-8 bg-gray-400 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-400 rounded-full peer border-2 border-gray-300 peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-400 after:border-2 after:rounded-full after:h-6 after:w-6 after:transition-all after:shadow-lg peer-checked:bg-gradient-to-r peer-checked:from-orange-500 peer-checked:to-orange-600 peer-checked:border-orange-500 shadow-inner"></div>
                    </label>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h4 className="font-semibold text-gray-900">Promotional Offers</h4>
                    <p className="text-sm text-gray-600">Receive deals and special offers</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold ${notifications.promotionalOffers ? 'text-orange-600' : 'text-gray-400'}`}>
                      {notifications.promotionalOffers ? 'ON' : 'OFF'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={notifications.promotionalOffers}
                        onChange={() => handleNotificationToggle('promotionalOffers')}
                      />
                      <div className="w-14 h-8 bg-gray-400 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-400 rounded-full peer border-2 border-gray-300 peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-400 after:border-2 after:rounded-full after:h-6 after:w-6 after:transition-all after:shadow-lg peer-checked:bg-gradient-to-r peer-checked:from-orange-500 peer-checked:to-orange-600 peer-checked:border-orange-500 shadow-inner"></div>
                    </label>
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div>
                    <h4 className="font-semibold text-gray-900">New Products</h4>
                    <p className="text-sm text-gray-600">Get notified about new arrivals</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-sm font-bold ${notifications.newProducts ? 'text-orange-600' : 'text-gray-400'}`}>
                      {notifications.newProducts ? 'ON' : 'OFF'}
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={notifications.newProducts}
                        onChange={() => handleNotificationToggle('newProducts')}
                      />
                      <div className="w-14 h-8 bg-gray-400 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-400 rounded-full peer border-2 border-gray-300 peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-gray-400 after:border-2 after:rounded-full after:h-6 after:w-6 after:transition-all after:shadow-lg peer-checked:bg-gradient-to-r peer-checked:from-orange-500 peer-checked:to-orange-600 peer-checked:border-orange-500 shadow-inner"></div>
                    </label>
                  </div>
                </div>
                <div className="pt-4">
                  <PushNotifications />
                </div>
              </div>
            </div>

            {/* App Preferences */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">⚙️</span>
                App Preferences
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Language</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Kannada</option>
                    <option>Tamil</option>
                    <option>Telugu</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Currency</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                    <option>INR (₹)</option>
                    <option>USD ($)</option>
                    <option>EUR (€)</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Theme</label>
                  <select 
                    value={theme}
                    onChange={(e) => {
                      setTheme(e.target.value);
                      toast.success(`Theme changed to ${e.target.value}`);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  >
                    <option>Light Mode</option>
                    <option>Dark Mode</option>
                    <option>Auto</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-2">Default Delivery Time</label>
                  <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500">
                    <option>ASAP</option>
                    <option>30 minutes</option>
                    <option>1 hour</option>
                    <option>2 hours</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                Quick Actions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <button 
                  onClick={() => handleTabChange('addresses')}
                  className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors text-left"
                >
                  <span className="text-2xl">📍</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">Manage Addresses</h4>
                    <p className="text-sm text-gray-600">Add or edit delivery addresses</p>
                  </div>
                </button>
                
                <button 
                  onClick={() => navigate('/help-support')}
                  className="flex items-center gap-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors text-left"
                >
                  <span className="text-2xl">❓</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">Help & Support</h4>
                    <p className="text-sm text-gray-600">Get help or contact support</p>
                  </div>
                </button>
                
                <button className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors text-left">
                  <span className="text-2xl">💳</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">Payment Methods</h4>
                    <p className="text-sm text-gray-600">Manage your payment options</p>
                  </div>
                </button>
                
                <button className="flex items-center gap-3 p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors text-left">
                  <span className="text-2xl">📊</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">Order History</h4>
                    <p className="text-sm text-gray-600">View your past orders</p>
                  </div>
                </button>
                
                <button className="flex items-center gap-3 p-4 bg-pink-50 rounded-lg hover:bg-pink-100 transition-colors text-left">
                  <span className="text-2xl">🎁</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">Refer & Earn</h4>
                    <p className="text-sm text-gray-600">Invite friends and earn rewards</p>
                  </div>
                </button>
                
                <button className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors text-left">
                  <span className="text-2xl">⭐</span>
                  <div>
                    <h4 className="font-semibold text-gray-900">Rate App</h4>
                    <p className="text-sm text-gray-600">Share your feedback</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Data & Privacy */}
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">🛡️</span>
                Data & Privacy
              </h3>
              <div className="space-y-4">
                <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left">
                  <div>
                    <h4 className="font-semibold text-gray-900">Download My Data</h4>
                    <p className="text-sm text-gray-600">Export your account data</p>
                  </div>
                  <span className="text-gray-400">→</span>
                </button>
                
                <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors text-left">
                  <div>
                    <h4 className="font-semibold text-gray-900">Privacy Policy</h4>
                    <p className="text-sm text-gray-600">Read our privacy policy</p>
                  </div>
                  <span className="text-gray-400">→</span>
                </button>
                
                <button className="w-full flex items-center justify-between p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors text-left text-red-700">
                  <div>
                    <h4 className="font-semibold">Delete Account</h4>
                    <p className="text-sm">Permanently delete your account</p>
                  </div>
                  <span className="text-red-400">⚠️</span>
                </button>
              </div>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate(-1)} // Mock navigate will use window.history.back()
          className="flex items-center gap-2 text-primary hover:text-primary-dark transition-all group font-bold"
        >
          <ArrowLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span>Back</span>
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 transition-all group font-bold bg-orange-50 hover:bg-orange-100 px-4 py-2 rounded-lg border border-orange-200"
        >
          <span className="text-xl">🏠</span>
          <span>Home</span>
        </button>
      </div>

      <div className="flex items-center mb-8 bg-white p-6 rounded-lg shadow-lg border border-gray-200">
        <div className="w-20 h-20 bg-orange-500 rounded-full flex items-center justify-center mr-6 shadow-lg border-4 border-white">
          <span className="text-5xl font-black text-white" style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.8), -1px -1px 2px rgba(0,0,0,0.8)' }}>{user.name.charAt(0).toUpperCase()}</span>
        </div>
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-2">Welcome back, <span className="text-orange-600 font-black">{user.name}!</span></h1>
          <p className="text-lg font-semibold text-gray-700">{user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white p-6 rounded-lg shadow border">
            <h2 className="text-xl font-bold mb-8 text-gray-900">Account Menu</h2>
            <nav className="space-y-4">
              <button
                onClick={() => handleTabChange('profile')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: activeTab === 'profile' ? '#f97316' : 'transparent',
                  color: activeTab === 'profile' ? '#ffffff' : '#374151'
                }}
                className={`px-5 py-4 rounded-xl transition-all duration-300 ease-in-out text-lg font-medium border-2 ${
                  activeTab === 'profile'
                    ? 'shadow-lg shadow-orange-500/25 border-orange-600'
                    : 'border-gray-200 hover:bg-gray-100 hover:translate-x-1 hover:shadow-md'
                }`}
              >
                <UserCircleIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: activeTab === 'profile' ? '#ffffff' : '#374151' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: activeTab === 'profile' ? '#ffffff' : '#374151' }}
                >
                  My Profile
                </span>
              </button>
              <button
                onClick={() => handleTabChange('orders')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: activeTab === 'orders' ? '#f97316' : 'transparent',
                  color: activeTab === 'orders' ? '#ffffff' : '#374151'
                }}
                className={`px-5 py-4 rounded-xl transition-all duration-300 ease-in-out text-lg font-medium border-2 ${
                  activeTab === 'orders'
                    ? 'shadow-lg shadow-orange-500/25 border-orange-600'
                    : 'border-gray-200 hover:bg-gray-100 hover:translate-x-1 hover:shadow-md'
                }`}
              >
                <ClipboardDocumentListIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: activeTab === 'orders' ? '#ffffff' : '#374151' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: activeTab === 'orders' ? '#ffffff' : '#374151' }}
                >
                  My Orders
                </span>
              </button>
              <button
                onClick={() => handleTabChange('addresses')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: activeTab === 'addresses' ? '#f97316' : 'transparent',
                  color: activeTab === 'addresses' ? '#ffffff' : '#374151'
                }}
                className={`px-5 py-4 rounded-xl transition-all duration-300 ease-in-out text-lg font-medium border-2 ${
                  activeTab === 'addresses'
                    ? 'shadow-lg shadow-orange-500/25 border-orange-600'
                    : 'border-gray-200 hover:bg-gray-100 hover:translate-x-1 hover:shadow-md'
                }`}
              >
                <MapPinIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: activeTab === 'addresses' ? '#ffffff' : '#374151' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: activeTab === 'addresses' ? '#ffffff' : '#374151' }}
                >
                  Saved Addresses
                </span>
              </button>
              <button
                onClick={() => handleTabChange('wishlist')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: activeTab === 'wishlist' ? '#f97316' : 'transparent',
                  color: activeTab === 'wishlist' ? '#ffffff' : '#374151'
                }}
                className={`px-5 py-4 rounded-xl transition-all duration-300 ease-in-out text-lg font-medium border-2 ${
                  activeTab === 'wishlist'
                    ? 'shadow-lg shadow-orange-500/25 border-orange-600'
                    : 'border-gray-200 hover:bg-gray-100 hover:translate-x-1 hover:shadow-md'
                }`}
              >
                <HeartIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: activeTab === 'wishlist' ? '#ffffff' : '#374151' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: activeTab === 'wishlist' ? '#ffffff' : '#374151' }}
                >
                  Wishlist
                </span>
              </button>
              <button
                onClick={() => handleTabChange('settings')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: activeTab === 'settings' ? '#f97316' : 'transparent',
                  color: activeTab === 'settings' ? '#ffffff' : '#374151'
                }}
                className={`px-5 py-4 rounded-xl transition-all duration-300 ease-in-out text-lg font-medium border-2 ${
                  activeTab === 'settings'
                    ? 'shadow-lg shadow-orange-500/25 border-orange-600'
                    : 'border-gray-200 hover:bg-gray-100 hover:translate-x-1 hover:shadow-md'
                }`}
              >
                <Cog6ToothIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: activeTab === 'settings' ? '#ffffff' : '#374151' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: activeTab === 'settings' ? '#ffffff' : '#374151' }}
                >
                  Settings
                </span>
              </button>
              <button
                onClick={() => navigate('/help-support')}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#dbeafe',
                  color: '#1d4ed8'
                }}
                className="px-5 py-4 hover:bg-blue-100 hover:translate-x-1 hover:shadow-md rounded-xl transition-all duration-300 ease-in-out text-lg font-medium border-2 border-blue-200"
              >
                <QuestionMarkCircleIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: '#1d4ed8' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: '#1d4ed8' }}
                >
                  Help & Support
                </span>
              </button>
              <button
                onClick={handleLogout}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  backgroundColor: '#fee2e2',
                  color: '#dc2626'
                }}
                className="px-5 py-4 hover:bg-red-200 hover:translate-x-1 hover:shadow-md rounded-xl mt-6 transition-all duration-300 ease-in-out text-lg font-medium border border-red-300"
              >
                <ArrowRightOnRectangleIcon 
                  className="h-6 w-6 mr-4" 
                  style={{ color: '#dc2626' }} 
                />
                <span 
                  className="text-lg font-medium"
                  style={{ color: '#dc2626' }}
                >
                  Logout
                </span>
              </button>
            </nav>
          </div>
        </div>

        <div className="md:col-span-3">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
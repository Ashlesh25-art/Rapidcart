import React, { useEffect, useState } from 'react';
import { CheckCircleIcon, TruckIcon, ClockIcon } from '@heroicons/react/24/solid';
import { toast } from 'react-hot-toast';

// OrdersPanel
// - Reads orders from localStorage (key: 'orders')
// - Shows list, details, timeline
// - Allows cancelling (updates status + cancelledAt)
// - Allows paying via a modal (card / UPI) which updates status to 'Paid'

export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(null);

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({ cardNumber: '', cardName: '', expiryDate: '', cvv: '' });
  const [upiDetails, setUpiDetails] = useState({ provider: '', upiId: '' });

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('orders') || '[]');
      if (!saved || saved.length === 0) {
        // seed some demo orders so the panel is not empty during development
        const demo = [
          {
            id: '1001',
            date: new Date(Date.now() - 86400000 * 2).toLocaleDateString(),
            total: 1299.5,
            status: 'Delivered',
            paymentMethod: 'Credit/Debit Card',
            items: [
              { name: 'Demo Item 1', quantity: 2, price: 299.75 },
              { name: 'Demo Item 2', quantity: 1, price: 700.0 },
            ],
            timeline: [
              { status: 'Packing', completed: true, time: 30 },
              { status: 'On the Way', completed: true, time: 120 },
              { status: 'Delivered', completed: true, time: 0 },
            ],
          },
        ];
        setOrders(demo);
        localStorage.setItem('orders', JSON.stringify(demo));
      } else {
        setOrders(saved);
      }
    } catch (err) {
      console.error('Failed to read orders from localStorage', err);
      setOrders([]);
    }
  }, []);

  const persist = (next) => {
    setOrders(next);
    try {
      localStorage.setItem('orders', JSON.stringify(next));
    } catch (err) {
      console.error('Failed to persist orders', err);
    }
  };

  const handleCancelOrder = (id) => setCancellingOrder(id);
  const confirmCancelOrder = (id) => {
    const updated = orders.map((o) => (o.id === id ? { ...o, status: 'Cancelled', cancelledAt: new Date().toISOString() } : o));
    persist(updated);
    toast.success(`Order ${id} cancelled`);
    setCancellingOrder(null);
  };

  const handlePayNow = (order) => {
    setPaymentOrder(order);
    setPaymentMethod('card');
    setCardDetails({ cardNumber: '', cardName: '', expiryDate: '', cvv: '' });
    setUpiDetails({ provider: '', upiId: '' });
    setShowPaymentModal(true);
  };

  const completePayment = (methodLabel) => {
    if (!paymentOrder) return;
    const updated = orders.map((o) => (o.id === paymentOrder.id ? { ...o, status: 'Paid', paymentMethod: methodLabel, paidAt: new Date().toISOString() } : o));
    persist(updated);
    toast.success('Payment recorded');
    setShowPaymentModal(false);
    setPaymentOrder(null);
  };

  const handleCardPayment = () => {
    const { cardNumber, cardName, expiryDate, cvv } = cardDetails;
    if (!cardNumber || !cardName || !expiryDate || !cvv) {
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
    completePayment(`${upiDetails.provider} UPI`);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Packing':
        return <ClockIcon className="w-5 h-5 text-blue-500" />;
      case 'On the Way':
        return <TruckIcon className="w-5 h-5 text-yellow-500" />;
      case 'Delivered':
      case 'Paid':
        return <CheckCircleIcon className="w-5 h-5 text-green-500" />;
      default:
        return <ClockIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  if (!orders || orders.length === 0) {
    return (
      <div className="text-center py-8">
        <h3 className="text-xl font-medium mb-2">No Orders Yet</h3>
        <p className="text-gray-600">You haven't placed any orders yet.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-gray-900">Your Orders</h2>

      <div className="space-y-6">
        {orders.map((order) => (
          <div key={order.id} className="border rounded-lg overflow-hidden">
            <div className="bg-gray-50 p-4 flex justify-between items-center border-b">
              <div>
                <p className="font-medium">Order #{order.id}</p>
                <p className="text-sm text-gray-600">Placed on {order.date}</p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-sm ${
                    order.status === 'Delivered'
                      ? 'bg-green-100 text-green-800'
                      : order.status === 'On the Way'
                      ? 'bg-yellow-100 text-yellow-800'
                      : order.status === 'Cancelled'
                      ? 'bg-red-100 text-red-800'
                      : order.status === 'Paid'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {order.status}
                </span>
                <p className="font-medium mt-1">₹{Math.round(order.total)}</p>
              </div>
            </div>

            {order.status === 'Cancelled' && order.cancelledAt && (
              <div className="p-4 bg-red-50 border-b border-red-200">
                <p className="text-sm text-red-800">
                  <strong>Cancelled Successfully!</strong> on {new Date(order.cancelledAt).toLocaleString()}
                </p>
                <p className="text-xs text-red-600 mt-1">Cancellation details will be shown here.</p>
              </div>
            )}

            {order.status !== 'Cancelled' && order.timeline && (
              <div className="p-4 bg-gray-50 border-b">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Order Progress</h4>
                <div className="flex items-center justify-between relative">
                  <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: order.status === 'Delivered' ? '100%' : order.status === 'On the Way' ? '50%' : '25%' }}
                    />
                  </div>

                  {order.timeline.map((step, idx) => (
                    <div key={idx} className="flex flex-col items-center relative z-10" style={{ flex: 1 }}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${step.completed ? 'bg-primary text-white' : 'bg-gray-200 text-gray-500'}`}>
                        {getStatusIcon(step.status)}
                      </div>
                      <p className={`text-xs font-medium text-center ${step.completed ? 'text-gray-800' : 'text-gray-500'}`}>{step.status}</p>
                      {step.time > 0 && <p className="text-xs text-gray-500 mt-1">{step.time} mins</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4">
              <h3 className="font-medium mb-2">Items</h3>
              <ul className="divide-y">
                {order.items.map((it, i) => (
                  <li key={i} className="py-2 flex justify-between">
                    <div>
                      <p>{it.name}</p>
                      <p className="text-sm text-gray-600">Qty: {it.quantity}</p>
                    </div>
                    <p className="font-medium">₹{Math.round(it.price)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-4 flex justify-between items-center">
                <div className="flex gap-2">
                  <button onClick={() => setSelectedOrder(selectedOrder === order.id ? null : order.id)} className="text-primary hover:text-primary-dark text-sm font-medium">
                    {selectedOrder === order.id ? 'Hide' : 'View'} Details
                  </button>

                  {order.status !== 'Delivered' && (
                    <>
                      <button onClick={() => handleCancelOrder(order.id)} className="text-red-600 hover:text-red-700 text-sm font-medium">
                        Cancel Order
                      </button>
                      {order.status !== 'Paid' && order.status !== 'Cancelled' && (
                        <button onClick={() => handlePayNow(order)} className="text-green-600 hover:text-green-700 text-sm font-medium ml-2">
                          Pay Now
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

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

              {cancellingOrder === order.id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                    <h3 className="text-lg font-semibold mb-4">Cancel Order?</h3>
                    <p className="text-gray-600 mb-6">Are you sure you want to cancel order #{order.id}? This action cannot be undone.</p>
                    <div className="flex gap-3">
                      <button onClick={() => setCancellingOrder(null)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        No, Keep Order
                      </button>
                      <button onClick={() => confirmCancelOrder(order.id)} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
                        Yes, Cancel
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Payment Modal */}
      {showPaymentModal && paymentOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Pay for Order #{paymentOrder.id}</h3>

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Select Payment Method</label>
              <div className="flex gap-4 mb-2">
                <button onClick={() => setPaymentMethod('card')} className={`px-4 py-2 rounded-lg border-2 font-medium ${paymentMethod === 'card' ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white text-gray-700'}`}>
                  Credit/Debit Card
                </button>
                <button onClick={() => setPaymentMethod('upi')} className={`px-4 py-2 rounded-lg border-2 font-medium ${paymentMethod === 'upi' ? 'border-primary bg-primary text-white' : 'border-gray-300 bg-white text-gray-700'}`}>
                  UPI
                </button>
              </div>
            </div>

            {paymentMethod === 'card' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Card Number</label>
                  <input type="text" placeholder="1234 5678 9012 3456" maxLength={19} value={cardDetails.cardNumber} onChange={(e) => setCardDetails({ ...cardDetails, cardNumber: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Cardholder Name</label>
                  <input type="text" placeholder="JOHN DOE" value={cardDetails.cardName} onChange={(e) => setCardDetails({ ...cardDetails, cardName: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Expiry Date</label>
                    <input type="text" placeholder="MM/YY" maxLength={5} value={cardDetails.expiryDate} onChange={(e) => setCardDetails({ ...cardDetails, expiryDate: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">CVV</label>
                    <input type="text" placeholder="123" maxLength={3} value={cardDetails.cvv} onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setShowPaymentModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                  <button onClick={handleCardPayment} className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Pay ₹{Math.round(paymentOrder.total)}</button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Select Provider</label>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <button onClick={() => setUpiDetails({ ...upiDetails, provider: 'PhonePe' })} className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'PhonePe' ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'}`}>
                      <div className="text-center"><p className="font-bold text-purple-600">PhonePe</p></div>
                    </button>
                    <button onClick={() => setUpiDetails({ ...upiDetails, provider: 'Paytm' })} className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'Paytm' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}>
                      <div className="text-center"><p className="font-bold text-blue-600">Paytm</p></div>
                    </button>
                    <button onClick={() => setUpiDetails({ ...upiDetails, provider: 'Google Pay' })} className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'Google Pay' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'}`}>
                      <div className="text-center"><p className="font-bold text-green-600">Google Pay</p></div>
                    </button>
                    <button onClick={() => setUpiDetails({ ...upiDetails, provider: 'Other' })} className={`p-4 border-2 rounded-lg transition-all ${upiDetails.provider === 'Other' ? 'border-gray-500 bg-gray-50' : 'border-gray-200 hover:border-gray-300'}`}>
                      <div className="text-center"><p className="font-bold text-gray-600">Other</p></div>
                    </button>
                  </div>
                  <input type="text" placeholder="yourname@upi" value={upiDetails.upiId} onChange={(e) => setUpiDetails({ ...upiDetails, upiId: e.target.value })} className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary" />
                </div>
                <div className="flex gap-3 mt-6">
                  <button onClick={() => setShowPaymentModal(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">Cancel</button>
                  <button onClick={handleUPIPayment} className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark">Pay ₹{Math.round(paymentOrder.total)}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

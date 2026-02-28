import React, { useContext, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TrackingContext } from '../context/TrackingContext';
import OrderTracker from '../components/tracking/OrderTracker';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const OrderTrackingPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { activeOrders } = useContext(TrackingContext);
  
  const order = activeOrders.find(o => o.id === orderId);
  
  if (!order) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Order Not Found
          </h2>
          <p className="text-gray-600 mb-6">
            We couldn't find the order you're looking for. It may have been delivered or the tracking link is invalid.
          </p>
          <button 
            onClick={() => navigate('/')}
            className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center mb-6">
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-lg mr-4"
        >
          <ArrowLeftIcon className="w-6 h-6" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Track Your Order
          </h1>
          <p className="text-gray-600">
            Real-time updates on your delivery
          </p>
        </div>
      </div>
      
      {/* Order Tracker Component */}
      <OrderTracker orderId={orderId} />
      
      {/* Quick Actions */}
      <div className="mt-8 bg-gray-50 rounded-lg p-6">
        <h3 className="font-medium text-gray-800 mb-4">Need Help?</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-4 rounded-lg">
            <div className="text-2xl mb-2">🔄</div>
            <div className="font-medium text-gray-800">Order Issues</div>
            <div className="text-sm text-gray-600">Report problems with your order</div>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <div className="text-2xl mb-2">💬</div>
            <div className="font-medium text-gray-800">Live Chat</div>
            <div className="text-sm text-gray-600">Chat with our support team</div>
          </div>
          <div className="bg-white p-4 rounded-lg">
            <div className="text-2xl mb-2">📞</div>
            <div className="font-medium text-gray-800">Call Support</div>
            <div className="text-sm text-gray-600">Speak with customer service</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingPage;
import React, { useContext, useEffect, useState } from 'react';
import { TrackingContext } from '../../context/TrackingContext';
import { LocationContext } from '../../context/LocationContext';

const OrderTracker = ({ orderId }) => {
  const { getOrder, calculateETA, getOrderProgress, ORDER_STATUSES } = useContext(TrackingContext);
  const { location } = useContext(LocationContext);
  const [order, setOrder] = useState(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    const orderData = getOrder(orderId);
    setOrder(orderData);

    // Refresh order data every 2 seconds
    const interval = setInterval(() => {
      const updatedOrder = getOrder(orderId);
      setOrder(updatedOrder);
    }, 2000);

    return () => clearInterval(interval);
  }, [orderId, getOrder]);

  if (!order) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <span className="ml-2">Loading order details...</span>
      </div>
    );
  }

  const progress = getOrderProgress(order.status);
  const eta = calculateETA(order);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Order Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Order #{order.id}</h2>
          <p className="text-sm text-gray-600">
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-green-600">
            {eta === 'Arriving now!' ? '🎉' : '⏱️'} {eta}
          </div>
          <p className="text-sm text-gray-600">Estimated delivery</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            {ORDER_STATUSES[order.status]}
          </span>
          <span className="text-sm text-gray-500">{progress}% Complete</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Tracking Steps */}
      <div className="space-y-4 mb-6">
        {Object.entries(ORDER_STATUSES).map(([status, label], index) => {
          const isComplete = getOrderProgress(status) <= progress;
          const isCurrent = order.status === status;
          
          return (
            <div key={status} className="flex items-center">
              <div className={`
                w-4 h-4 rounded-full flex-shrink-0 
                ${isComplete ? 'bg-green-600' : 'bg-gray-300'}
                ${isCurrent ? 'ring-4 ring-green-200' : ''}
              `}>
                {isComplete && (
                  <svg className="w-3 h-3 text-white m-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
              <div className="ml-4 flex-grow">
                <div className={`text-sm font-medium ${isComplete ? 'text-gray-800' : 'text-gray-500'}`}>
                  {label}
                </div>
                {isCurrent && (
                  <div className="text-xs text-green-600 mt-1">
                    📍 Currently in progress
                  </div>
                )}
              </div>
              {isComplete && (
                <div className="text-xs text-gray-500">
                  {new Date(order.updatedAt).toLocaleTimeString()}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Delivery Partner Info */}
      {order.deliveryPartner && order.status === 'PICKED_UP' && (
        <div className="border rounded-lg p-4 bg-green-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-bold">
                {order.deliveryPartner.name.charAt(0)}
              </div>
              <div className="ml-3">
                <div className="font-medium text-gray-800">
                  {order.deliveryPartner.name}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <span className="text-yellow-500">★</span>
                  <span className="ml-1">{order.deliveryPartner.rating}</span>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                📞
              </button>
              <button className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                💬
              </button>
            </div>
          </div>
          <div className="mt-3 text-sm text-gray-700">
            Your delivery partner is on the way with your order!
          </div>
        </div>
      )}

      {/* Live Map (Mock) */}
      {order.deliveryPartner && (
        <div className="mt-6">
          <div className="bg-gray-100 rounded-lg h-64 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">🗺️</div>
              <div className="font-medium text-gray-700">Live Tracking Map</div>
              <div className="text-sm text-gray-600 mt-1">
                Delivery partner location updates every 30 seconds
              </div>
              <div className="mt-4 bg-green-100 px-4 py-2 rounded-full inline-block">
                📍 Currently 2.1 km away
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Items Summary */}
      <div className="mt-6 border-t pt-4">
        <h3 className="font-medium text-gray-800 mb-3">Order Items ({order.items.length})</h3>
        <div className="space-y-2">
          {order.items.slice(0, 3).map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span>{item.name} × {item.quantity}</span>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          {order.items.length > 3 && (
            <div className="text-sm text-gray-500">
              +{order.items.length - 3} more items
            </div>
          )}
        </div>
        <div className="flex justify-between font-medium text-gray-800 border-t pt-2 mt-2">
          <span>Total Amount</span>
          <span>₹{order.totalAmount.toFixed(2)}</span>
        </div>
      </div>

      {/* Help Section */}
      <div className="mt-6 flex space-x-4">
        <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200">
          📞 Call Support
        </button>
        <button className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200">
          ❌ Cancel Order
        </button>
      </div>
    </div>
  );
};

export default OrderTracker;
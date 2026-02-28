import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrackingContext } from '../../context/TrackingContext';

const ActiveOrderAlert = () => {
  const navigate = useNavigate();
  const { activeOrders, calculateETA, ORDER_STATUSES } = useContext(TrackingContext);
  
  // Find the most recent active order (not delivered)
  const activeOrder = activeOrders.find(order => order.status !== 'DELIVERED');
  
  if (!activeOrder) return null;
  
  const eta = calculateETA(activeOrder);
  const statusText = ORDER_STATUSES[activeOrder.status] || activeOrder.status;
  
  const handleTrackOrder = () => {
    navigate(`/track/${activeOrder.id}`);
  };
  
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:max-w-sm">
      <div className="bg-green-600 text-white rounded-lg shadow-lg p-4 animate-slide-up">
        <div className="flex items-center justify-between">
          <div className="flex-grow">
            <div className="font-semibold text-sm">
              🚚 Order #{activeOrder.id.substr(-6)}
            </div>
            <div className="text-green-100 text-xs">
              {statusText} • ETA: {eta}
            </div>
          </div>
          <button
            onClick={handleTrackOrder}
            className="ml-3 bg-green-700 hover:bg-green-800 px-3 py-1 rounded text-xs font-medium"
          >
            Track
          </button>
        </div>
        
        {/* Progress bar */}
        <div className="mt-2 w-full bg-green-700 rounded-full h-1">
          <div 
            className="bg-white h-1 rounded-full transition-all duration-300"
            style={{ 
              width: `${(Object.keys(ORDER_STATUSES).indexOf(activeOrder.status) + 1) * 25}%` 
            }}
          ></div>
        </div>
      </div>
    </div>
  );
};

export default ActiveOrderAlert;
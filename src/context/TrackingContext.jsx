import { createContext, useState, useEffect, useRef } from 'react';

export const TrackingContext = createContext();

export const TrackingProvider = ({ children }) => {
  const [activeOrders, setActiveOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [deliveryPartner, setDeliveryPartner] = useState(null);
  const [isTracking, setIsTracking] = useState(false);
  const socketRef = useRef(null);

  // Order statuses for tracking
  const ORDER_STATUSES = {
    PLACED: 'Order Placed',
    CONFIRMED: 'Order Confirmed',
    PREPARING: 'Being Prepared', 
    PICKED_UP: 'Out for Delivery',
    DELIVERED: 'Delivered'
  };

  // Connect to WebSocket for real-time updates
  useEffect(() => {
    // Mock WebSocket implementation - in production, connect to actual WebSocket server
    const connectWebSocket = () => {
      // socketRef.current = new WebSocket('ws://localhost:8000/ws');
      
      // Simulate WebSocket with periodic updates for demo
      const interval = setInterval(() => {
        if (activeOrders.length > 0) {
          simulateOrderUpdates();
        }
      }, 3000);

      return () => clearInterval(interval);
    };

    return connectWebSocket();
  }, [activeOrders]);

  // Simulate real-time order updates
  const simulateOrderUpdates = () => {
    setActiveOrders(prevOrders => 
      prevOrders.map(order => {
        if (order.status === 'PLACED' && Math.random() > 0.7) {
          return { ...order, status: 'CONFIRMED', updatedAt: new Date() };
        }
        if (order.status === 'CONFIRMED' && Math.random() > 0.8) {
          return { 
            ...order, 
            status: 'PREPARING', 
            estimatedDelivery: new Date(Date.now() + 8 * 60000),
            updatedAt: new Date()
          };
        }
        if (order.status === 'PREPARING' && Math.random() > 0.9) {
          return { 
            ...order, 
            status: 'PICKED_UP', 
            estimatedDelivery: new Date(Date.now() + 5 * 60000),
            updatedAt: new Date(),
            deliveryPartner: {
              id: 'DP001',
              name: 'Rajesh Kumar',
              phone: '+919876543210',
              currentLocation: { lat: 28.7041, lng: 77.1025 },
              rating: 4.8
            }
          };
        }
        if (order.status === 'PICKED_UP' && Math.random() > 0.95) {
          return { 
            ...order, 
            status: 'DELIVERED', 
            deliveredAt: new Date(),
            updatedAt: new Date()
          };
        }
        return order;
      })
    );
  };

  // Create new order for tracking
  const createOrder = (orderData) => {
    const newOrder = {
      id: `ORD${Date.now()}`,
      status: 'PLACED',
      items: orderData.items,
      totalAmount: orderData.totalAmount,
      deliveryAddress: orderData.deliveryAddress,
      estimatedDelivery: new Date(Date.now() + 10 * 60000), // 10 minutes
      createdAt: new Date(),
      updatedAt: new Date(),
      trackingSteps: [
        {
          status: 'PLACED',
          timestamp: new Date(),
          message: 'Order placed successfully'
        }
      ]
    };

    setActiveOrders(prev => [...prev, newOrder]);
    return newOrder;
  };

  // Start tracking specific order
  const startTracking = (orderId) => {
    const order = activeOrders.find(o => o.id === orderId);
    if (order) {
      setSelectedOrder(order);
      setIsTracking(true);
    }
  };

  // Stop tracking
  const stopTracking = () => {
    setSelectedOrder(null);
    setIsTracking(false);
  };

  // Get order by ID
  const getOrder = (orderId) => {
    return activeOrders.find(o => o.id === orderId);
  };

  // Calculate delivery ETA
  const calculateETA = (order) => {
    if (!order?.estimatedDelivery) return 'Calculating...';
    
    const now = new Date();
    const eta = new Date(order.estimatedDelivery);
    const diffMinutes = Math.round((eta - now) / 60000);
    
    if (diffMinutes <= 0) return 'Arriving now!';
    if (diffMinutes === 1) return '1 minute';
    return `${diffMinutes} minutes`;
  };

  // Get progress percentage
  const getOrderProgress = (status) => {
    const progressMap = {
      PLACED: 20,
      CONFIRMED: 40, 
      PREPARING: 60,
      PICKED_UP: 80,
      DELIVERED: 100
    };
    return progressMap[status] || 0;
  };

  const value = {
    activeOrders,
    selectedOrder,
    deliveryPartner,
    isTracking,
    ORDER_STATUSES,
    createOrder,
    startTracking,
    stopTracking,
    getOrder,
    calculateETA,
    getOrderProgress,
    setActiveOrders
  };

  return (
    <TrackingContext.Provider value={value}>
      {children}
    </TrackingContext.Provider>
  );
};
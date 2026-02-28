import React, { useState, useEffect } from 'react';
import { BellIcon, XMarkIcon, CheckCircleIcon, ExclamationTriangleIcon, InformationCircleIcon, SparklesIcon, ClockIcon, TrashIcon } from '@heroicons/react/24/outline';
import PushNotifications from './PushNotifications';

const NotificationCenter = ({ 
  isOpen = false, 
  onClose, 
  notifications = [],
  className = "" 
}) => {
  const [activeTab, setActiveTab] = useState('all');
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Mock notifications for demo
  const mockNotifications = [
    {
      id: 1,
      type: 'order-delivered',
      title: '🎉 Order Delivered!',
      message: 'Your order #12345 has been delivered successfully. Enjoy your groceries!',
      timestamp: new Date(Date.now() - 5 * 60 * 1000),
      read: false,
      priority: 'high',
      actions: [
        { label: 'Rate Order', action: 'rate', orderId: '12345' },
        { label: 'Reorder', action: 'reorder', orderId: '12345' }
      ],
      metadata: {
        orderId: '12345',
        deliveryTime: '8 minutes',
        total: '₹456'
      }
    },
    {
      id: 2,
      type: 'order-pickup',
      title: '🚚 Order Picked Up',
      message: 'Ravi Kumar picked up your order #12346. Delivery in 5 minutes.',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      read: false,
      priority: 'high',
      actions: [
        { label: 'Live Tracking', action: 'track', orderId: '12346' },
        { label: 'Call Delivery', action: 'call', phone: '+919876543210' }
      ],
      metadata: {
        orderId: '12346',
        partnerName: 'Ravi Kumar',
        eta: '5 minutes'
      }
    },
    {
      id: 3,
      type: 'price-alert',
      title: '💰 Price Drop Alert',
      message: 'Organic Bananas is now ₹45 (was ₹60). Save ₹15!',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
      read: true,
      priority: 'medium',
      actions: [
        { label: 'Buy Now', action: 'buy', productId: 'ban001' },
        { label: 'Add to Wishlist', action: 'wishlist', productId: 'ban001' }
      ],
      metadata: {
        productId: 'ban001',
        oldPrice: '₹60',
        newPrice: '₹45',
        savings: '₹15'
      }
    },
    {
      id: 4,
      type: 'stock-alert',
      title: '📦 Item Back in Stock',
      message: 'Premium Basmati Rice is back in stock! Don\'t miss out - order now.',
      timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000),
      read: true,
      priority: 'medium',
      actions: [
        { label: 'Add to Cart', action: 'buy', productId: 'rice001' },
        { label: 'View Product', action: 'view', productId: 'rice001' }
      ],
      metadata: {
        productId: 'rice001',
        stockLevel: 25
      }
    },
    {
      id: 5,
      type: 'daily-deal',
      title: '⚡ Daily Deal Alert',
      message: '30% OFF on Fruits, Vegetables. Valid until 6 PM today.',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
      read: true,
      priority: 'low',
      actions: [
        { label: 'Shop Now', action: 'shop', category: 'deals' },
        { label: 'Share Deal', action: 'share', dealId: 'deal001' }
      ],
      metadata: {
        dealId: 'deal001',
        discount: '30%',
        categories: ['Fruits', 'Vegetables'],
        validUntil: '6 PM today'
      }
    }
  ];

  const allNotifications = [...mockNotifications, ...notifications];

  useEffect(() => {
    filterNotifications();
    setUnreadCount(allNotifications.filter(n => !n.read).length);
  }, [activeTab, allNotifications]);

  const filterNotifications = () => {
    let filtered = allNotifications;

    switch (activeTab) {
      case 'unread':
        filtered = allNotifications.filter(n => !n.read);
        break;
      case 'orders':
        filtered = allNotifications.filter(n => 
          n.type.includes('order') || n.type === 'delivery'
        );
        break;
      case 'deals':
        filtered = allNotifications.filter(n => 
          n.type === 'price-alert' || n.type === 'daily-deal' || n.type === 'stock-alert'
        );
        break;
      default:
        filtered = allNotifications;
    }

    // Sort by timestamp (newest first)
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    setFilteredNotifications(filtered);
  };

  const markAsRead = (id) => {
    // In a real app, this would update the backend
    const notification = allNotifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      filterNotifications();
    }
  };

  const markAllAsRead = () => {
    allNotifications.forEach(n => n.read = true);
    filterNotifications();
  };

  const deleteNotification = (id) => {
    // In a real app, this would delete from backend
    const index = allNotifications.findIndex(n => n.id === id);
    if (index > -1) {
      allNotifications.splice(index, 1);
      filterNotifications();
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'order-delivered':
      case 'order-confirmed':
        return <CheckCircleIcon className="w-5 h-5 text-green-600" />;
      case 'order-pickup':
        return <ClockIcon className="w-5 h-5 text-blue-600" />;
      case 'price-alert':
      case 'daily-deal':
        return <SparklesIcon className="w-5 h-5 text-orange-600" />;
      case 'stock-alert':
        return <ExclamationTriangleIcon className="w-5 h-5 text-purple-600" />;
      default:
        return <InformationCircleIcon className="w-5 h-5 text-gray-600" />;
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'high':
        return 'border-l-4 border-l-red-500';
      case 'medium':
        return 'border-l-4 border-l-yellow-500';
      default:
        return 'border-l-4 border-l-gray-300';
    }
  };

  const formatTimestamp = (timestamp) => {
    const now = new Date();
    const diff = now - new Date(timestamp);
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(timestamp).toLocaleDateString();
  };

  const handleActionClick = (action) => {
    // Handle notification actions
    switch (action.action) {
      case 'track':
        window.location.href = `/tracking/${action.orderId}`;
        break;
      case 'rate':
        window.location.href = `/orders/${action.orderId}`;
        break;
      case 'buy':
        window.location.href = `/product/${action.productId}`;
        break;
      case 'call':
        window.location.href = `tel:${action.phone}`;
        break;
      case 'shop':
        window.location.href = '/offers';
        break;
      default:
        console.log('Action not implemented:', action);
    }
    
    onClose?.();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 z-50 ${className}`}>
      {/* Overlay */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Notification Panel */}
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <div className="flex items-center space-x-3">
            <BellIcon className="w-6 h-6 text-gray-700" />
            <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
            {unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-white">
          {[
            { key: 'all', label: 'All', count: allNotifications.length },
            { key: 'unread', label: 'Unread', count: unreadCount },
            { key: 'orders', label: 'Orders', count: allNotifications.filter(n => n.type.includes('order')).length },
            { key: 'deals', label: 'Deals', count: allNotifications.filter(n => n.type === 'price-alert' || n.type === 'daily-deal').length }
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 px-3 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-1 text-xs bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Actions */}
        {filteredNotifications.length > 0 && (
          <div className="flex items-center justify-between px-4 py-2 bg-gray-50 border-b">
            <button
              onClick={markAllAsRead}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              Mark all as read
            </button>
            <button
              onClick={() => setFilteredNotifications([])}
              className="text-sm text-red-600 hover:text-red-700"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto">
          {filteredNotifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
              <BellIcon className="w-12 h-12 text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
              <p className="text-gray-600 mb-6">
                {activeTab === 'all' 
                  ? "You're all caught up! New notifications will appear here."
                  : `No ${activeTab} notifications at the moment.`}
              </p>
              
              {/* Push Notifications Setup */}
              <div className="w-full max-w-sm">
                <PushNotifications className="border-0 shadow-none" />
              </div>
            </div>
          ) : (
            <div className="divide-y">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 transition-colors ${
                    !notification.read ? 'bg-blue-50' : ''
                  } ${getPriorityClass(notification.priority)}`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {getNotificationIcon(notification.type)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium truncate ${
                          !notification.read ? 'text-gray-900' : 'text-gray-700'
                        }`}>
                          {notification.title}
                        </h4>
                        
                        <div className="flex items-center space-x-2 ml-2 flex-shrink-0">
                          <span className="text-xs text-gray-500">
                            {formatTimestamp(notification.timestamp)}
                          </span>
                          
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                          
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="p-1 text-gray-400 hover:text-red-500 rounded"
                          >
                            <TrashIcon className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      
                      <p className="mt-1 text-sm text-gray-600">
                        {notification.message}
                      </p>
                      
                      {/* Metadata */}
                      {notification.metadata && (
                        <div className="mt-2 text-xs text-gray-500">
                          {Object.entries(notification.metadata)
                            .slice(0, 2)
                            .map(([key, value]) => (
                              <span key={key} className="mr-3">
                                {key}: {String(value)}
                              </span>
                            ))}
                        </div>
                      )}
                      
                      {/* Actions */}
                      {notification.actions && notification.actions.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {notification.actions.map((action, index) => (
                            <button
                              key={index}
                              onClick={() => handleActionClick(action)}
                              className="px-3 py-1 text-xs font-medium text-blue-600 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      )}
                      
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="mt-2 text-xs text-blue-600 hover:text-blue-700"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
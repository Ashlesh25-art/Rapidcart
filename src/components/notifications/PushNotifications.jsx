import React, { useState, useEffect } from 'react';
import { BellIcon, XMarkIcon, CheckIcon, ClockIcon, CogIcon } from '@heroicons/react/24/outline';
import pushNotificationsService from '../../services/pushNotifications';
import useAuth from '../../hooks/useAuth';

const PushNotifications = ({ className = "" }) => {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [permission, setPermission] = useState('default');
  const [notifications, setNotifications] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    // Check initial state
    const supported = localStorage.getItem('pushNotificationsSupported') === 'true';
    const enabled = localStorage.getItem('pushNotificationsEnabled') === 'true';
    
    setIsSupported(supported);
    setIsEnabled(enabled);
    setPermission(Notification?.permission || 'default');
    
    // Load analytics
    loadAnalytics();
    
    // Setup listeners if user is logged in
    if (user && enabled) {
      setupNotificationListeners();
    }
    
    return () => {
      pushNotificationsService.cleanup();
    };
  }, [user]);

  const loadAnalytics = () => {
    const analyticsData = pushNotificationsService.getAnalytics();
    setAnalytics(analyticsData);
  };

  const setupNotificationListeners = () => {
    if (user) {
      pushNotificationsService.setupRealTimeListeners(user.id);
    }
  };

  const initializeNotifications = async () => {
    setIsLoading(true);
    try {
      const success = await pushNotificationsService.initialize();
      setIsEnabled(success);
      setPermission(Notification.permission);
      
      if (success && user) {
        // Subscribe user to push notifications
        await pushNotificationsService.subscribe(user.id, {
          app: 'InstaMart',
          version: '1.0'
        });
        
        setupNotificationListeners();
        
        // Send welcome notification
        await sendTestNotification('welcome');
      }
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
    } finally {
      setIsLoading(false);
      loadAnalytics();
    }
  };

  const sendTestNotification = async (type) => {
    const testNotifications = {
      welcome: {
        template: 'orderPlaced',
        data: {
          orderId: 'TEST123',
          total: '245.50',
          estimatedTime: '8-10'
        }
      },
      orderUpdate: {
        template: 'orderPickedUp',
        data: {
          orderId: 'TEST124',
          partnerName: 'Ravi Kumar',
          eta: '5'
        }
      },
      priceAlert: {
        template: 'priceAlert',
        data: {
          name: 'Organic Bananas',
          newPrice: '45',
          oldPrice: '60',
          savings: '15',
          id: 'ban001',
          image: '/api/placeholder/100/100'
        }
      },
      stockAlert: {
        template: 'outOfStock',
        data: {
          name: 'Premium Basmati Rice',
          id: 'rice001',
          image: '/api/placeholder/100/100'
        }
      },
      dailyDeal: {
        template: 'dailyDeal',
        data: {
          discount: 30,
          items: ['Fruits', 'Vegetables'],
          validUntil: '6 PM today',
          id: 'deal001'
        }
      }
    };

    const notification = testNotifications[type];
    if (notification) {
      await pushNotificationsService.sendTemplateNotification(
        notification.template, 
        notification.data
      );
      loadAnalytics();
    }
  };

  const handlePermissionRequest = () => {
    if (permission === 'default') {
      initializeNotifications();
    } else if (permission === 'denied') {
      alert('Notifications are blocked. Please enable them in your browser settings.');
    }
  };

  if (!isSupported) {
    return (
      <div className={`bg-gray-50 rounded-lg p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          <BellIcon className="w-6 h-6 text-gray-400" />
          <div>
            <h3 className="font-medium text-gray-900">Notifications Not Supported</h3>
            <p className="text-sm text-gray-600">Your browser doesn't support push notifications</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-lg shadow-sm border p-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="relative">
            <BellIcon className="w-6 h-6 text-blue-600" />
            {isEnabled && (
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900">Push Notifications</h2>
            <p className="text-sm text-gray-600">
              {isEnabled ? 'Real-time alerts enabled' : 'Get instant order updates'}
            </p>
          </div>
        </div>
        
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <CogIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Status and Controls */}
      <div className="space-y-4">
        {/* Permission Status */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${
              permission === 'granted' ? 'bg-green-500' : 
              permission === 'denied' ? 'bg-red-500' : 'bg-yellow-500'
            }`}></div>
            <div>
              <div className="font-medium text-gray-900">
                {permission === 'granted' ? 'Notifications Enabled' :
                 permission === 'denied' ? 'Notifications Blocked' :
                 'Permission Required'}
              </div>
              <div className="text-sm text-gray-600">
                {permission === 'granted' ? 'You\'ll receive real-time updates' :
                 permission === 'denied' ? 'Enable in browser settings to get alerts' :
                 'Allow notifications for order updates'}
              </div>
            </div>
          </div>
          
          {permission !== 'granted' && (
            <button
              onClick={handlePermissionRequest}
              disabled={isLoading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Setting up...' : 'Enable'}
            </button>
          )}
        </div>

        {/* Test Notifications */}
        {isEnabled && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900 flex items-center space-x-2">
              <span>Test Notifications</span>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">Demo</span>
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                onClick={() => sendTestNotification('orderUpdate')}
                className="p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg transition-colors"
              >
                <div className="font-medium text-green-800 text-sm">Order Pickup</div>
                <div className="text-xs text-green-600">Test delivery alert</div>
              </button>
              
              <button
                onClick={() => sendTestNotification('priceAlert')}
                className="p-3 text-left bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
              >
                <div className="font-medium text-orange-800 text-sm">Price Drop</div>
                <div className="text-xs text-orange-600">Test price alert</div>
              </button>
              
              <button
                onClick={() => sendTestNotification('stockAlert')}
                className="p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors"
              >
                <div className="font-medium text-purple-800 text-sm">Back in Stock</div>
                <div className="text-xs text-purple-600">Test stock alert</div>
              </button>
              
              <button
                onClick={() => sendTestNotification('dailyDeal')}
                className="p-3 text-left bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
              >
                <div className="font-medium text-red-800 text-sm">Daily Deal</div>
                <div className="text-xs text-red-600">Test deal alert</div>
              </button>
            </div>
          </div>
        )}

        {/* Analytics */}
        {analytics && isEnabled && (
          <div className="space-y-3">
            <h3 className="font-medium text-gray-900">Notification Stats</h3>
            
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{analytics.today}</div>
                <div className="text-xs text-blue-800">Today</div>
              </div>
              
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{analytics.thisWeek}</div>
                <div className="text-xs text-green-800">This Week</div>
              </div>
              
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">{analytics.total}</div>
                <div className="text-xs text-purple-800">All Time</div>
              </div>
            </div>
            
            {/* Recent Notifications */}
            {analytics.recent && analytics.recent.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Notifications</h4>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {analytics.recent.map((notif, index) => (
                    <div key={index} className="flex items-center justify-between text-xs bg-gray-50 p-2 rounded">
                      <span className="font-medium truncate">{notif.title}</span>
                      <span className="text-gray-500 ml-2">
                        {new Date(notif.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && isEnabled && (
          <div className="border-t pt-4 space-y-3">
            <h3 className="font-medium text-gray-900">Notification Settings</h3>
            
            <div className="space-y-2">
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Order status updates</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Price drop alerts</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Stock availability</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" defaultChecked className="rounded" />
                <span className="text-sm text-gray-700">Daily deals & offers</span>
              </label>
              
              <label className="flex items-center space-x-3">
                <input type="checkbox" className="rounded" />
                <span className="text-sm text-gray-700">Cart reminders</span>
              </label>
            </div>
            
            <div className="mt-4 pt-3 border-t">
              <button className="text-sm text-red-600 hover:text-red-700">
                Clear notification history
              </button>
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="bg-blue-50 rounded-lg p-4 mt-4">
          <div className="flex items-start space-x-3">
            <BellIcon className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-blue-800 font-medium mb-1">How it works:</p>
              <ul className="text-blue-700 space-y-1 text-xs">
                <li>• Get instant alerts for order status changes</li>
                <li>• Receive price drop notifications on watched items</li>
                <li>• Be notified when out-of-stock items return</li>
                <li>• Get exclusive deal alerts before they expire</li>
                <li>• Works even when the app is closed</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PushNotifications;
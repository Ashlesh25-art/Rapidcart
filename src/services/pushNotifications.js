// Push Notifications Service with Real-time Alerts
class PushNotificationsService {
  constructor() {
    this.permission = 'default';
    this.isSupported = 'Notification' in window && 'serviceWorker' in navigator;
    this.registration = null;
    this.subscribers = new Map();
    this.queue = [];
    this.isInitialized = false;
  }

  // Initialize push notifications
  async initialize() {
    if (!this.isSupported) {
      console.warn('Push notifications not supported in this browser');
      localStorage.setItem('pushNotificationsSupported', 'false');
      return false;
    }

    try {
      // Request notification permission
      this.permission = await Notification.requestPermission();
      
      if (this.permission === 'granted') {
        // Register service worker for push notifications
        if ('serviceWorker' in navigator) {
          try {
            this.registration = await navigator.serviceWorker.register('/sw.js');
            console.log('Service Worker registered successfully');
          } catch (error) {
            console.warn('Service Worker registration failed:', error);
          }
        }

        this.isInitialized = true;
        localStorage.setItem('pushNotificationsEnabled', 'true');
        localStorage.setItem('pushNotificationsSupported', 'true');
        
        // Process any queued notifications
        this.processQueue();
        
        return true;
      } else {
        localStorage.setItem('pushNotificationsEnabled', 'false');
        localStorage.setItem('pushNotificationsSupported', 'true');
        return false;
      }
    } catch (error) {
      console.error('Failed to initialize push notifications:', error);
      return false;
    }
  }

  // Check if notifications are enabled
  isEnabled() {
    return this.permission === 'granted' && this.isInitialized;
  }

  // Subscribe to notifications (for backend integration)
  async subscribe(userId, deviceInfo = {}) {
    if (!this.isEnabled() || !this.registration) {
      return null;
    }

    try {
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.generateVAPIDKey()
      });

      // Store subscription info
      const subscriptionData = {
        userId,
        subscription: subscription.toJSON(),
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language,
          ...deviceInfo
        },
        subscribedAt: new Date().toISOString()
      };

      localStorage.setItem('pushSubscription', JSON.stringify(subscriptionData));
      
      // Send to backend (placeholder - would integrate with real push service)
      await this.sendSubscriptionToBackend(subscriptionData);
      
      return subscriptionData;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      return null;
    }
  }

  // Send local notification
  async sendNotification(title, options = {}) {
    if (!this.isEnabled()) {
      // If not enabled, queue the notification
      this.queue.push({ title, options, timestamp: Date.now() });
      return false;
    }

    try {
      const notification = new Notification(title, {
        icon: options.icon || '/logo192.png',
        badge: options.badge || '/logo192.png',
        image: options.image,
        body: options.body || '',
        tag: options.tag || 'default',
        renotify: options.renotify || false,
        requireInteraction: options.requireInteraction || false,
        silent: options.silent || false,
        timestamp: options.timestamp || Date.now(),
        actions: options.actions || [],
        data: options.data || {},
        dir: options.dir || 'auto',
        lang: options.lang || 'en',
        vibrate: options.vibrate || [200, 100, 200],
        ...options
      });

      // Handle notification interactions
      notification.onclick = (event) => {
        event.preventDefault();
        window.focus();
        
        if (options.onClick) {
          options.onClick(event, notification);
        } else if (options.url) {
          window.open(options.url, '_blank');
        }
        
        notification.close();
      };

      notification.onclose = (event) => {
        if (options.onClose) {
          options.onClose(event, notification);
        }
      };

      notification.onerror = (event) => {
        console.error('Notification error:', event);
        if (options.onError) {
          options.onError(event, notification);
        }
      };

      // Auto-close after specified time (default 5 seconds)
      const autoCloseTime = options.autoClose || 5000;
      if (autoCloseTime > 0) {
        setTimeout(() => {
          notification.close();
        }, autoCloseTime);
      }

      // Track notification
      this.trackNotification(title, options);
      
      return notification;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return false;
    }
  }

  // Process queued notifications
  processQueue() {
    if (this.queue.length === 0) return;

    const queuedNotifications = [...this.queue];
    this.queue = [];

    queuedNotifications.forEach(({ title, options }) => {
      this.sendNotification(title, options);
    });
  }

  // Predefined notification templates
  getNotificationTemplates() {
    return {
      orderPlaced: {
        title: '🛍️ Order Placed Successfully!',
        icon: '/icons/order-placed.png',
        tag: 'order-placed',
        autoClose: 6000,
        generateOptions: (orderData) => ({
          body: `Order #${orderData.orderId} for ₹${orderData.total} has been placed. Expected delivery in ${orderData.estimatedTime} minutes.`,
          data: { type: 'order-placed', orderId: orderData.orderId },
          actions: [
            { action: 'track', title: '📍 Track Order' },
            { action: 'view', title: '👁️ View Details' }
          ],
          url: `/tracking/${orderData.orderId}`
        })
      },

      orderConfirmed: {
        title: '✅ Order Confirmed',
        icon: '/icons/order-confirmed.png',
        tag: 'order-confirmed',
        autoClose: 5000,
        generateOptions: (orderData) => ({
          body: `Your order #${orderData.orderId} has been confirmed and is being prepared.`,
          data: { type: 'order-confirmed', orderId: orderData.orderId },
          actions: [
            { action: 'track', title: '📍 Track Order' }
          ]
        })
      },

      orderPickedUp: {
        title: '🚚 Order Picked Up',
        icon: '/icons/delivery-truck.png',
        tag: 'order-pickup',
        autoClose: 7000,
        generateOptions: (orderData) => ({
          body: `${orderData.partnerName} picked up your order #${orderData.orderId}. Delivery in ${orderData.eta} minutes.`,
          data: { type: 'order-pickup', orderId: orderData.orderId },
          actions: [
            { action: 'track', title: '🗺️ Live Tracking' },
            { action: 'call', title: '📞 Call Delivery' }
          ],
          vibrate: [200, 100, 200, 100, 200]
        })
      },

      orderDelivered: {
        title: '🎉 Order Delivered!',
        icon: '/icons/delivered.png',
        tag: 'order-delivered',
        autoClose: 8000,
        generateOptions: (orderData) => ({
          body: `Your order #${orderData.orderId} has been delivered successfully. Enjoy your groceries!`,
          data: { type: 'order-delivered', orderId: orderData.orderId },
          actions: [
            { action: 'rate', title: '⭐ Rate Order' },
            { action: 'reorder', title: '🔄 Reorder' }
          ],
          requireInteraction: true
        })
      },

      outOfStock: {
        title: '📦 Item Back in Stock',
        icon: '/icons/in-stock.png',
        tag: 'stock-alert',
        autoClose: 6000,
        generateOptions: (itemData) => ({
          body: `${itemData.name} is back in stock! Don't miss out - order now.`,
          data: { type: 'stock-alert', productId: itemData.id },
          actions: [
            { action: 'buy', title: '🛒 Add to Cart' },
            { action: 'view', title: '👁️ View Product' }
          ],
          image: itemData.image
        })
      },

      priceAlert: {
        title: '💰 Price Drop Alert',
        icon: '/icons/price-drop.png',
        tag: 'price-alert',
        autoClose: 7000,
        generateOptions: (itemData) => ({
          body: `${itemData.name} is now ₹${itemData.newPrice} (was ₹${itemData.oldPrice}). Save ₹${itemData.savings}!`,
          data: { type: 'price-alert', productId: itemData.id },
          actions: [
            { action: 'buy', title: '🛒 Buy Now' },
            { action: 'wishlist', title: '❤️ Add to Wishlist' }
          ],
          requireInteraction: true
        })
      },

      dailyDeal: {
        title: '⚡ Daily Deal Alert',
        icon: '/icons/flash-sale.png',
        tag: 'daily-deal',
        autoClose: 10000,
        generateOptions: (dealData) => ({
          body: `${dealData.discount}% OFF on ${dealData.items.join(', ')}. Valid until ${dealData.validUntil}.`,
          data: { type: 'daily-deal', dealId: dealData.id },
          actions: [
            { action: 'shop', title: '🛍️ Shop Now' },
            { action: 'share', title: '📤 Share Deal' }
          ],
          vibrate: [300, 200, 300],
          requireInteraction: true
        })
      },

      cartReminder: {
        title: '🛒 Cart Reminder',
        icon: '/icons/cart-reminder.png',
        tag: 'cart-reminder',
        autoClose: 8000,
        generateOptions: (cartData) => ({
          body: `Don't forget your ${cartData.itemCount} items worth ₹${cartData.total}. Complete your order now!`,
          data: { type: 'cart-reminder', cartId: cartData.id },
          actions: [
            { action: 'checkout', title: '💳 Checkout Now' },
            { action: 'view', title: '👁️ View Cart' }
          ]
        })
      }
    };
  }

  // Send template-based notification
  async sendTemplateNotification(templateName, data) {
    const templates = this.getNotificationTemplates();
    const template = templates[templateName];

    if (!template) {
      console.error(`Unknown notification template: ${templateName}`);
      return false;
    }

    const options = {
      ...template,
      ...template.generateOptions(data)
    };

    return await this.sendNotification(template.title, options);
  }

  // Real-time notification listeners
  setupRealTimeListeners(userId) {
    // WebSocket connection for real-time notifications
    if (typeof window.io !== 'undefined') {
      const socket = window.io();
      
      socket.on(`user:${userId}:notification`, (notification) => {
        this.sendTemplateNotification(notification.template, notification.data);
      });

      socket.on('order-update', (orderData) => {
        switch (orderData.status) {
          case 'CONFIRMED':
            this.sendTemplateNotification('orderConfirmed', orderData);
            break;
          case 'PICKED_UP':
            this.sendTemplateNotification('orderPickedUp', orderData);
            break;
          case 'DELIVERED':
            this.sendTemplateNotification('orderDelivered', orderData);
            break;
        }
      });

      this.socketConnection = socket;
    } else {
      // Fallback to polling for real-time updates
      this.startPolling(userId);
    }
  }

  // Polling fallback for real-time notifications
  startPolling(userId, interval = 30000) {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }

    this.pollingInterval = setInterval(async () => {
      try {
        const response = await fetch(`/api/notifications/${userId}/pending`);
        const notifications = await response.json();

        notifications.forEach(notification => {
          this.sendTemplateNotification(notification.template, notification.data);
        });
      } catch (error) {
        console.error('Failed to fetch pending notifications:', error);
      }
    }, interval);
  }

  // Track notification analytics
  trackNotification(title, options) {
    const trackingData = {
      title,
      type: options.data?.type || 'unknown',
      timestamp: new Date().toISOString(),
      action: 'sent'
    };

    // Store in localStorage for analytics
    const existing = JSON.parse(localStorage.getItem('notificationAnalytics') || '[]');
    existing.push(trackingData);
    
    // Keep only last 1000 entries
    if (existing.length > 1000) {
      existing.splice(0, existing.length - 1000);
    }
    
    localStorage.setItem('notificationAnalytics', JSON.stringify(existing));
  }

  // Get notification analytics
  getAnalytics() {
    const data = JSON.parse(localStorage.getItem('notificationAnalytics') || '[]');
    const now = Date.now();
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    const oneWeekAgo = now - (7 * 24 * 60 * 60 * 1000);

    return {
      total: data.length,
      today: data.filter(n => new Date(n.timestamp).getTime() > oneDayAgo).length,
      thisWeek: data.filter(n => new Date(n.timestamp).getTime() > oneWeekAgo).length,
      byType: data.reduce((acc, n) => {
        acc[n.type] = (acc[n.type] || 0) + 1;
        return acc;
      }, {}),
      recent: data.slice(-10).reverse()
    };
  }

  // Utility methods
  generateVAPIDKey() {
    // In a real app, this would be your VAPID public key
    return 'BMxYauXvs6mj8gvaiZx7oCF_5vj7LgmpUNYHAGgFfO6AzMhiL3zIMGF0vPqfqNHH9';
  }

  async sendSubscriptionToBackend(subscriptionData) {
    try {
      const response = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(subscriptionData)
      });
      
      if (!response.ok) {
        throw new Error('Failed to send subscription to backend');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Backend subscription failed:', error);
      // Continue working offline
      return null;
    }
  }

  // Clean up
  cleanup() {
    if (this.socketConnection) {
      this.socketConnection.disconnect();
    }
    
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }
  }
}

// Export singleton instance
const pushNotificationsService = new PushNotificationsService();
export default pushNotificationsService;
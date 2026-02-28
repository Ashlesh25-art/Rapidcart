// Service Worker for Push Notifications
const CACHE_NAME = 'instamart-notifications-v1';
const NOTIFICATION_ACTIONS = {
  'track': { url: '/tracking/', icon: '/icons/track.png' },
  'view': { url: '/orders/', icon: '/icons/view.png' },
  'buy': { url: '/product/', icon: '/icons/buy.png' },
  'cart': { url: '/cart', icon: '/icons/cart.png' },
  'checkout': { url: '/checkout', icon: '/icons/checkout.png' },
  'call': { action: 'call', icon: '/icons/phone.png' },
  'rate': { url: '/orders/', icon: '/icons/star.png' },
  'reorder': { url: '/orders/', icon: '/icons/reorder.png' },
  'share': { action: 'share', icon: '/icons/share.png' }
};

// Install Service Worker
self.addEventListener('install', (event) => {
  console.log('Push Notification Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/icons/notification-icon.png',
        '/icons/badge-icon.png',
        '/logo192.png',
        '/manifest.json'
      ]).catch(err => {
        console.log('Cache preload failed:', err);
        // Don't fail installation if caching fails
      });
    })
  );
  
  self.skipWaiting();
});

// Activate Service Worker
self.addEventListener('activate', (event) => {
  console.log('Push Notification Service Worker activated');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (cacheName !== CACHE_NAME) {
              return caches.delete(cacheName);
            }
          })
        );
      }),
      // Take control of all clients
      self.clients.claim()
    ])
  );
});

// Handle Push Events
self.addEventListener('push', (event) => {
  console.log('Push notification received:', event);
  
  let notificationData;
  
  try {
    notificationData = event.data ? event.data.json() : {
      title: 'InstaMart',
      body: 'You have a new notification',
      icon: '/logo192.png'
    };
  } catch (error) {
    console.error('Error parsing push data:', error);
    notificationData = {
      title: 'InstaMart',
      body: 'You received a new notification',
      icon: '/logo192.png'
    };
  }

  const title = notificationData.title || 'InstaMart';
  const options = {
    body: notificationData.body || 'You have a new notification',
    icon: notificationData.icon || '/logo192.png',
    badge: notificationData.badge || '/logo192.png',
    image: notificationData.image,
    tag: notificationData.tag || 'default',
    data: notificationData.data || {},
    actions: notificationData.actions || [],
    requireInteraction: notificationData.requireInteraction || false,
    silent: notificationData.silent || false,
    timestamp: notificationData.timestamp || Date.now(),
    vibrate: notificationData.vibrate || [200, 100, 200],
    dir: 'ltr',
    lang: 'en'
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Handle Notification Click
self.addEventListener('notificationclick', (event) => {
  console.log('Notification clicked:', event);
  
  const notification = event.notification;
  const action = event.action;
  const data = notification.data || {};
  
  notification.close();
  
  event.waitUntil(
    handleNotificationClick(action, data, notification)
  );
});

// Handle Notification Close
self.addEventListener('notificationclose', (event) => {
  console.log('Notification closed:', event);
  
  // Track notification dismissal
  const data = event.notification.data || {};
  if (data.trackingId) {
    fetch('/api/notifications/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trackingId: data.trackingId,
        action: 'dismissed',
        timestamp: Date.now()
      })
    }).catch(err => console.log('Tracking failed:', err));
  }
});

// Handle notification click actions
async function handleNotificationClick(action, data, notification) {
  try {
    // Get window client
    const windowClients = await self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    });
    
    let url = '/';
    let shouldFocus = true;
    
    // Determine action
    if (action && NOTIFICATION_ACTIONS[action]) {
      const actionConfig = NOTIFICATION_ACTIONS[action];
      
      if (actionConfig.url) {
        // URL-based actions
        if (action === 'track' && data.orderId) {
          url = `/tracking/${data.orderId}`;
        } else if (action === 'view' && data.orderId) {
          url = `/orders/${data.orderId}`;
        } else if (action === 'buy' && data.productId) {
          url = `/product/${data.productId}`;
        } else {
          url = actionConfig.url;
        }
      } else if (actionConfig.action === 'call') {
        // Special actions
        handleCallAction(data);
        return;
      } else if (actionConfig.action === 'share') {
        handleShareAction(data, notification);
        return;
      }
    } else {
      // Default click behavior
      if (data.type === 'order-placed' || data.type === 'order-confirmed' || 
          data.type === 'order-pickup' || data.type === 'order-delivered') {
        url = data.orderId ? `/tracking/${data.orderId}` : '/orders';
      } else if (data.type === 'price-alert' || data.type === 'stock-alert') {
        url = data.productId ? `/product/${data.productId}` : '/';
      } else if (data.type === 'daily-deal') {
        url = '/offers';
      } else if (data.type === 'cart-reminder') {
        url = '/cart';
      }
    }
    
    // Track click
    if (data.trackingId) {
      fetch('/api/notifications/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trackingId: data.trackingId,
          action: action || 'clicked',
          timestamp: Date.now()
        })
      }).catch(err => console.log('Tracking failed:', err));
    }
    
    // Open or focus window
    if (shouldFocus) {
      if (windowClients.length > 0) {
        // Focus existing window and navigate
        const client = windowClients[0];
        await client.focus();
        
        if (url !== '/') {
          client.postMessage({
            type: 'NOTIFICATION_CLICK',
            url: url,
            data: data
          });
        }
      } else {
        // Open new window
        await self.clients.openWindow(url);
      }
    }
    
  } catch (error) {
    console.error('Error handling notification click:', error);
    
    // Fallback: just open the app
    try {
      await self.clients.openWindow('/');
    } catch (fallbackError) {
      console.error('Fallback navigation failed:', fallbackError);
    }
  }
}

// Handle call action
function handleCallAction(data) {
  if (data.phone) {
    self.clients.openWindow(`tel:${data.phone}`);
  } else {
    // Default delivery support number
    self.clients.openWindow('tel:+911234567890');
  }
}

// Handle share action
async function handleShareAction(data, notification) {
  try {
    const windowClients = await self.clients.matchAll({ type: 'window' });
    
    if (windowClients.length > 0) {
      windowClients[0].postMessage({
        type: 'SHARE_NOTIFICATION',
        title: notification.title,
        body: notification.body,
        data: data
      });
      
      await windowClients[0].focus();
    } else {
      await self.clients.openWindow('/');
    }
  } catch (error) {
    console.error('Share action failed:', error);
  }
}

// Background sync for offline notifications
self.addEventListener('sync', (event) => {
  if (event.tag === 'notification-sync') {
    event.waitUntil(syncPendingNotifications());
  }
});

// Sync pending notifications when online
async function syncPendingNotifications() {
  try {
    // Get pending notifications from IndexedDB or cache
    const cache = await caches.open(CACHE_NAME);
    const pendingNotifications = await cache.match('/pending-notifications');
    
    if (pendingNotifications) {
      const notifications = await pendingNotifications.json();
      
      // Send each notification
      for (const notification of notifications) {
        await self.registration.showNotification(
          notification.title, 
          notification.options
        );
      }
      
      // Clear pending notifications
      await cache.delete('/pending-notifications');
    }
  } catch (error) {
    console.error('Failed to sync pending notifications:', error);
  }
}

// Message handler for communication with main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker received message:', event.data);
  
  if (event.data && event.data.type === 'SEND_NOTIFICATION') {
    const { title, options } = event.data;
    
    self.registration.showNotification(title, options)
      .then(() => {
        event.ports[0]?.postMessage({ success: true });
      })
      .catch((error) => {
        console.error('Failed to show notification:', error);
        event.ports[0]?.postMessage({ success: false, error: error.message });
      });
  }
});

// Error handler
self.addEventListener('error', (event) => {
  console.error('Service Worker error:', event);
});

// Unhandled promise rejection handler
self.addEventListener('unhandledrejection', (event) => {
  console.error('Service Worker unhandled promise rejection:', event);
  event.preventDefault();
});

console.log('Push Notification Service Worker loaded successfully');
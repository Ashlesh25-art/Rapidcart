// API Configuration
export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  SEND_OTP: '/api/auth/send-otp',
  VERIFY_OTP: '/api/auth/verify-otp',
  RESEND_OTP: '/api/auth/resend-otp',
  
  // Products
  PRODUCTS: '/api/products',
  PRODUCT_DETAIL: (id) => `/api/products/${id}`,
  
  // Categories
  CATEGORIES: '/api/categories',
  CATEGORY_PRODUCTS: (id) => `/api/categories/${id}/products`,
  
  // Orders
  ORDERS: '/api/orders',
  CREATE_ORDER: '/api/orders',
};

// App Constants
export const APP_NAME = 'Rapidmart';
export const OTP_LENGTH = 6;
export const OTP_RESEND_TIME = 30; // seconds

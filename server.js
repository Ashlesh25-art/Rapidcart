require('dotenv').config();
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
const PORT = process.env.PORT || 5000;

// Twilio Configuration
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;

let twilioClient = null;
// Only initialize Twilio if valid credentials are provided
if (accountSid && authToken && twilioPhoneNumber && 
    accountSid.startsWith('AC') && accountSid.length > 10) {
  try {
    twilioClient = twilio(accountSid, authToken);
    console.log('✅ Twilio configured successfully');
  } catch (error) {
    console.log('⚠️  Twilio initialization failed:', error.message);
    console.log('⚠️  Using mock OTP mode.');
  }
} else {
  console.log('⚠️  Twilio credentials not configured. Using mock OTP mode.');
}

// In-memory OTP storage (in production, use Redis or database)
const otpStore = new Map();

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const products = [
  { id: 1, name: 'Fresh Milk', price: 60, category: 'dairy', image: '/images/milk.jpg' },
  { id: 2, name: 'Organic Eggs', price: 120, category: 'dairy', image: '/images/eggs.jpg' },
  { id: 3, name: 'Brown Bread', price: 45, category: 'bakery', image: '/images/bread.jpg' },
  { id: 4, name: 'Apples', price: 150, category: 'fruits', image: '/images/apples.jpg' },
];

const categories = [
  { id: 'dairy', name: 'Dairy', icon: '🥛' },
  { id: 'bakery', name: 'Bakery', icon: '🍞' },
  { id: 'fruits', name: 'Fruits', icon: '🍎' },
  { id: 'vegetables', name: 'Vegetables', icon: '🥕' },
];

// API Routes
app.get('/', (req, res) => {
  res.json({ message: 'Rapidmart API Server is running!', status: 'OK' });
});

app.get('/api/products', (req, res) => {
  res.json({ success: true, data: products });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (product) {
    res.json({ success: true, data: product });
  } else {
    res.status(404).json({ success: false, message: 'Product not found' });
  }
});

app.get('/api/categories', (req, res) => {
  res.json({ success: true, data: categories });
});

app.get('/api/categories/:id/products', (req, res) => {
  const categoryProducts = products.filter(p => p.category === req.params.id);
  res.json({ success: true, data: categoryProducts });
});

// Auth routes
app.post('/api/auth/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    // Validate phone format (should include country code, e.g., +919876543210)
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    if (!phoneRegex.test(phone)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid phone format. Use international format (e.g., +919876543210)' 
      });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiryTime = Date.now() + (parseInt(process.env.OTP_EXPIRY_MINUTES) || 5) * 60 * 1000;

    // Store OTP with expiry
    otpStore.set(phone, { otp, expiryTime });

    // Send OTP via Twilio
    if (twilioClient) {
      try {
        await twilioClient.messages.create({
          body: `Your Rapidmart verification code is: ${otp}. Valid for ${process.env.OTP_EXPIRY_MINUTES || 5} minutes.`,
          from: twilioPhoneNumber,
          to: phone
        });

        console.log(`✅ OTP sent to ${phone}: ${otp}`);
        res.json({ 
          success: true, 
          message: 'OTP sent successfully',
          phone 
        });
      } catch (twilioError) {
        console.error('Twilio Error:', twilioError.message);
        // Still store OTP for development/testing
        console.log(`📱 [DEV MODE] OTP for ${phone}: ${otp}`);
        res.json({ 
          success: true, 
          message: 'OTP generated (check server console)',
          phone,
          devMode: true,
          otp: process.env.NODE_ENV === 'development' ? otp : undefined
        });
      }
    } else {
      // Mock mode - just log OTP
      console.log(`📱 [MOCK MODE] OTP for ${phone}: ${otp}`);
      res.json({ 
        success: true, 
        message: 'OTP sent (check server console)',
        phone,
        mockMode: true,
        otp: otp // In production, never send OTP in response
      });
    }
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP', error: error.message });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP are required' });
    }

    const storedData = otpStore.get(phone);

    if (!storedData) {
      return res.status(400).json({ success: false, message: 'OTP not found or expired' });
    }

    // Check if OTP is expired
    if (Date.now() > storedData.expiryTime) {
      otpStore.delete(phone);
      return res.status(400).json({ success: false, message: 'OTP has expired' });
    }

    // Verify OTP
    if (storedData.otp !== otp.toString()) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    // OTP verified successfully
    otpStore.delete(phone);

    // Generate a mock JWT token (in production, use proper JWT)
    const token = `mock-jwt-token-${Date.now()}`;

    console.log(`✅ OTP verified successfully for ${phone}`);
    
    res.json({ 
      success: true, 
      message: 'OTP verified successfully',
      token,
      user: {
        phone,
        id: Date.now(),
        name: 'User'
      }
    });
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({ success: false, message: 'Failed to verify OTP', error: error.message });
  }
});

// Resend OTP endpoint
app.post('/api/auth/resend-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({ success: false, message: 'Phone number is required' });
    }

    // Delete old OTP if exists
    otpStore.delete(phone);

    // Call send-otp logic
    req.url = '/api/auth/send-otp';
    return app._router.handle(req, res);
  } catch (error) {
    console.error('Resend OTP Error:', error);
    res.status(500).json({ success: false, message: 'Failed to resend OTP', error: error.message });
  }
});

// Orders
app.get('/api/orders', (req, res) => {
  res.json({ 
    success: true, 
    data: [
      { id: 1, date: '2024-11-01', total: 450, status: 'delivered' },
      { id: 2, date: '2024-11-03', total: 320, status: 'pending' }
    ] 
  });
});

app.post('/api/orders', (req, res) => {
  const { items, total, address } = req.body;
  res.json({ 
    success: true, 
    message: 'Order placed successfully',
    orderId: Date.now(),
    data: { items, total, address, status: 'pending' }
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 Rapidmart Backend Server`);
  console.log(`===============================`);
  console.log(`✅ Server is running on http://localhost:${PORT}`);
  console.log(`✅ API endpoints available at http://localhost:${PORT}/api`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  
  if (twilioClient) {
    console.log(`✅ Twilio OTP service: ENABLED`);
  } else {
    console.log(`⚠️  Twilio OTP service: DISABLED (using mock mode)`);
    console.log(`   Configure .env file with Twilio credentials to enable`);
  }
  
  console.log(`\n📱 OTP Endpoints:`);
  console.log(`   POST /api/auth/send-otp - Send OTP to phone`);
  console.log(`   POST /api/auth/verify-otp - Verify OTP`);
  console.log(`   POST /api/auth/resend-otp - Resend OTP`);
  console.log(`\nPress Ctrl+C to stop the server\n`);
});

module.exports = app;

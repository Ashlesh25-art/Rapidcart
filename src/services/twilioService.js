import { API_BASE_URL, API_ENDPOINTS } from '../utils/api';

class TwilioOTPService {
  async sendOTP(phone) {
    try {
      console.log('📱 Sending OTP to:', phone);
      
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.SEND_OTP}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone }),
      });

      // Check if response is JSON before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend server not responding. Please check if the server is running on port 5000.');
      }

      const data = await response.json();
      console.log('✅ OTP Response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send OTP');
      }

      return data;
    } catch (error) {
      console.error('❌ Error sending OTP:', error);
      
      // Provide clear error message if backend is not available
      if (error.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to backend server. Please start the server with: python app.py');
      }
      
      throw error;
    }
  }

  async verifyOTP(phone, otp) {
    try {
      console.log('🔐 Verifying OTP for:', phone);
      
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.VERIFY_OTP}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone, otp }),
      });

      // Check if response is JSON before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend server not responding. Please check if the server is running on port 5000.');
      }

      const data = await response.json();
      console.log('✅ Verify Response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Invalid OTP');
      }

      return data;
    } catch (error) {
      console.error('❌ Error verifying OTP:', error);
      
      // Provide clear error message if backend is not available
      if (error.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to backend server. Please start the server with: python app.py');
      }
      
      throw error;
    }
  }

  async resendOTP(phone) {
    try {
      console.log('🔄 Resending OTP to:', phone);
      
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.RESEND_OTP}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phone }),
      });

      // Check if response is JSON before parsing
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        throw new Error('Backend server not responding. Please check if the server is running on port 5000.');
      }

      const data = await response.json();
      console.log('✅ Resend Response:', data);

      if (!response.ok) {
        throw new Error(data.message || 'Failed to resend OTP');
      }

      return data;
    } catch (error) {
      console.error('❌ Error resending OTP:', error);
      
      // Provide clear error message if backend is not available
      if (error.message.includes('Failed to fetch')) {
        throw new Error('Cannot connect to backend server. Please start the server with: python app.py');
      }
      
      throw error;
    }
  }
}

const twilioOTPService = new TwilioOTPService();
export default twilioOTPService;

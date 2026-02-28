import { useState } from 'react';
import { PhoneIcon } from '@heroicons/react/24/outline';
import twilioService from '../../services/twilioService';

export default function PhoneStep({ onNext }) {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!phone.trim()) {
      setError('Phone number is required');
      return;
    }
    
    if (!/^[0-9]{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number');
      return;
    }
    
    // Clear any errors
    setError('');
    setLoading(true);
    
    try {
      // Format phone number to international format
      const formattedPhone = `+91${phone}`;
      
      // Send OTP via Twilio
      const response = await twilioService.sendOTP(formattedPhone);
      
      if (response.success) {
        // Move to next step (OTP verification)
        if (onNext) {
          onNext(phone, formattedPhone);
        }
      } else {
        setError(response.message || 'Failed to send OTP');
      }
    } catch (err) {
      console.error('Error sending OTP:', err);
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full mx-auto">
      <div className="text-center mb-6">
        <div className="bg-primary-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <PhoneIcon className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Login or Sign Up</h2>
        <p className="text-gray-600 mt-2">Enter your phone number to continue</p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <span className="text-gray-500">+91</span>
            </div>
            <input
              type="tel"
              id="phone"
              className={`form-input pl-12 pr-4 py-3 w-full border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-primary focus:border-primary`}
              placeholder="Enter 10-digit number"
              value={phone}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '');
                setPhone(value);
                if (error) setError('');
              }}
              maxLength={10}
            />
          </div>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
        
        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-primary hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition duration-200 ease-in-out"
        >
          {loading ? 'Sending OTP...' : 'Continue'}
        </button>
      </form>
      
      <div className="mt-6 text-center text-sm text-gray-600">
        <p>By continuing, you agree to our</p>
        <div className="mt-1">
          <a href="#" className="text-primary hover:text-primary-dark">Terms of Service</a>
          <span className="mx-1">•</span>
          <a href="#" className="text-primary hover:text-primary-dark">Privacy Policy</a>
        </div>
      </div>
    </div>
  );
}

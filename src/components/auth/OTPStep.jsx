import { useState, useEffect, useRef } from 'react';
import { LockClosedIcon } from '@heroicons/react/24/outline';
import twilioService from '../../services/twilioService';

export default function OTPStep({ phone, formattedPhone, onBack, onNext }) {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(30);
  const [canResend, setCanResend] = useState(false);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  // Set up timer for OTP resend
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    } else {
      setCanResend(true);
    }
  }, [timer]);

  const handleChange = (index, value) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Clear any existing errors
    if (error) setError('');

    // Auto-focus next input if current input is filled
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    // Move to previous input on backspace if current input is empty
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if OTP is complete
    if (otp.some(digit => !digit)) {
      setError('Please enter the complete OTP');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const otpValue = otp.join('');
      
      // Verify OTP with backend
      const response = await twilioService.verifyOTP(formattedPhone, otpValue);
      
      if (response.success) {
        // OTP verified successfully
        if (onNext) {
          onNext(otpValue);
        }
      } else {
        setError(response.message || 'Invalid OTP');
      }
    } catch (err) {
      console.error('Error verifying OTP:', err);
      setError(err.message || 'Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    // Reset OTP fields
    setOtp(['', '', '', '', '', '']);
    setError('');
    setTimer(30);
    setCanResend(false);
    
    // Focus first input
    inputRefs.current[0].focus();
    
    try {
      // Resend OTP via Twilio
      await twilioService.resendOTP(formattedPhone);
      console.log('✅ OTP resent to', formattedPhone);
    } catch (err) {
      console.error('Error resending OTP:', err);
      setError('Failed to resend OTP. Please try again.');
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md max-w-md w-full mx-auto">
      <div className="text-center mb-6">
        <div className="bg-primary-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <LockClosedIcon className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Verify Phone</h2>
        <p className="text-gray-600 mt-2">
          We've sent a verification code to <span className="font-medium">+91 {phone}</span>
        </p>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Enter 6-digit OTP</label>
          <div className="flex justify-between gap-2">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                maxLength="1"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`form-input w-14 h-14 text-center text-xl font-bold border ${error ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-primary focus:border-primary`}
                autoFocus={index === 0}
              />
            ))}
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
        </div>
        
        <div className="flex flex-col gap-3">
          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-primary-dark disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition duration-200 ease-in-out"
          >
            {loading ? 'Verifying...' : 'Verify'}
          </button>
          
          <button 
            type="button" 
            onClick={onBack}
            className="w-full bg-white border border-gray-300 text-gray-700 font-medium py-3 px-4 rounded-lg hover:bg-gray-50 transition duration-200 ease-in-out"
          >
            Back
          </button>
        </div>
      </form>
      
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-600">
          {canResend ? (
            <button 
              onClick={handleResendOTP}
              className="text-primary hover:text-primary-dark font-medium"
            >
              Resend OTP
            </button>
          ) : (
            <span>Resend OTP in <span className="font-medium">{timer}s</span></span>
          )}
        </p>
      </div>
    </div>
  );
}

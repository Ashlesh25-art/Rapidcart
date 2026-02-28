import { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import PhoneStep from './PhoneStep';
import OTPStep from './OTPStep';
import DetailsStep from './DetailsStep';
import useAuth from '../../hooks/useAuth';
import useUI from '../../hooks/useUI';

export default function LoginModal() {
  const { isLoginModalOpen, closeLoginModal } = useUI();
  const [step, setStep] = useState('phone'); // 'phone', 'otp', 'details'
  const [phone, setPhone] = useState('');
  const [formattedPhone, setFormattedPhone] = useState('');
  const [otp, setOtp] = useState('');
  const { login } = useAuth();

  // Handle phone step completion
  const handlePhoneSubmit = (phoneNumber, formatted) => {
    setPhone(phoneNumber);
    setFormattedPhone(formatted);
    setStep('otp');
  };

  // Handle OTP step completion
  const handleOTPSubmit = (otpValue) => {
    setOtp(otpValue);
    setStep('details');
  };

  // Handle back button in OTP step
  const handleOTPBack = () => {
    setStep('phone');
  };

  // Handle back button in details step
  const handleDetailsBack = () => {
    setStep('otp');
  };

  // Handle registration completion
  const handleRegistrationComplete = (userData) => {
    // Call login function from auth context
    login(userData.phone, userData.name);
    
    // Close the modal and reset step
    setStep('phone');
    closeLoginModal();
  };

  if (!isLoginModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        {/* Background overlay */}
        <div 
          className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" 
          onClick={closeLoginModal}
          aria-hidden="true"
        ></div>

        {/* Modal panel */}
        <div className="inline-block overflow-hidden text-left align-bottom transition-all transform bg-white rounded-lg shadow-xl sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          {/* Close button */}
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="text-gray-400 bg-white rounded-md hover:text-gray-500 focus:outline-none"
              onClick={closeLoginModal}
            >
              <span className="sr-only">Close</span>
              <XMarkIcon className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>
          
          {/* Modal content */}
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            {step === 'phone' && (
              <PhoneStep onNext={handlePhoneSubmit} />
            )}
            
            {step === 'otp' && (
              <OTPStep 
                phone={phone}
                formattedPhone={formattedPhone}
                onBack={handleOTPBack} 
                onNext={handleOTPSubmit} 
              />
            )}
            
            {step === 'details' && (
              <DetailsStep 
                phone={phone} 
                onBack={handleDetailsBack} 
                onComplete={handleRegistrationComplete} 
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

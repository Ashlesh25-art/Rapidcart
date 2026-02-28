import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const HelpSupport = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: 'general',
    priority: 'medium',
    subject: '',
    message: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    
    // Clear errors when user starts typing
    if (formErrors[name]) {
      setFormErrors({
        ...formErrors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Full name is required';
    } else if (formData.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    if (!formData.subject.trim()) {
      errors.subject = 'Subject is required';
    } else if (formData.subject.trim().length < 5) {
      errors.subject = 'Subject must be at least 5 characters';
    }
    
    if (!formData.message.trim()) {
      errors.message = 'Message is required';
    } else if (formData.message.trim().length < 20) {
      errors.message = 'Please provide more details (minimum 20 characters)';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const sendEmailNotification = async (supportData) => {
    // Simulate sending email to support team
    try {
      const emailContent = {
        to: 'ashleshskumar12@gmail.com',
        subject: `Support Request: ${supportData.subject}`,
        body: `
          New Support Request Details:
          
          Name: ${supportData.name}
          Email: ${supportData.email}
          Category: ${supportData.category}
          Priority: ${supportData.priority}
          Subject: ${supportData.subject}
          
          Message:
          ${supportData.message}
          
          Submitted: ${new Date().toLocaleString()}
        `
      };
      
      // In a real app, this would call an actual email service
      console.log('📧 Email sent to support team:', emailContent);
      return true;
    } catch (error) {
      console.error('Email sending failed:', error);
      return false;
    }
  };

  const saveSupportRequest = (supportData) => {
    try {
      const existingRequests = JSON.parse(localStorage.getItem('supportRequests') || '[]');
      const newRequest = {
        ...supportData,
        id: Date.now(),
        timestamp: new Date().toISOString(),
        status: 'pending'
      };
      
      existingRequests.unshift(newRequest);
      localStorage.setItem('supportRequests', JSON.stringify(existingRequests));
      
      return newRequest;
    } catch (error) {
      console.error('Failed to save support request:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Show loading toast
      const loadingToast = toast.loading('Submitting your support request...');
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Save to local storage for admin view
      const savedRequest = saveSupportRequest(formData);
      
      // Send email notification
      const emailSent = await sendEmailNotification(formData);
      
      // Clear form
      setFormData({ 
        name: '', 
        email: '', 
        category: 'general', 
        priority: 'medium', 
        subject: '', 
        message: '' 
      });
      
      setFormErrors({});
      
      // Success notification
      toast.dismiss(loadingToast);
      toast.success(
        `Support request #${savedRequest.id} submitted successfully! 🎉\n` +
        `${emailSent ? 'Email sent to our support team.' : 'Request saved in system.'} \n` +
        'We\'ll respond within 2-4 hours.', 
        { duration: 6000 }
      );
      
    } catch (error) {
      console.error('Form submission error:', error);
      toast.error('Failed to submit support request. Please try again or contact us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-gray-50 via-orange-50/30 to-pink-50/30 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 mb-6 transition-all group font-bold text-lg"
        >
          <ArrowLeftIcon className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </button>

        {/* Header Section */}
        <div className="text-center mb-8 animate-slide-up">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
            Help & <span className="text-orange-500">Support</span>
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-pink-500 mx-auto mb-6 rounded-full"></div>
          <p className="text-xl text-gray-600 leading-relaxed max-w-3xl mx-auto">
            We're here to help you with any questions or issues you may have.
          </p>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 mb-8">
          {/* Left Column - Quick Help */}
          <div className="xl:col-span-1 animate-slide-up stagger-1">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 h-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Quick Help</h2>
              
              <div className="space-y-4">
                <div className="p-4 bg-orange-50 rounded-lg border border-orange-100">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">❓</span>
                    <h3 className="text-lg font-semibold text-gray-900">Common Questions</h3>
                  </div>
                  <ul className="text-gray-600 space-y-2 ml-8">
                    <li>• How to track my order?</li>
                    <li>• How to cancel or modify order?</li>
                    <li>• Payment and refund policies</li>
                    <li>• Delivery time and charges</li>
                  </ul>
                </div>

                <div className="p-4 bg-green-50 rounded-lg border border-green-100">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">🛒</span>
                    <h3 className="text-lg font-semibold text-gray-900">Order Issues</h3>
                  </div>
                  <ul className="text-gray-600 space-y-2 ml-8">
                    <li>• Wrong or missing items</li>
                    <li>• Quality concerns</li>
                    <li>• Delivery delays</li>
                    <li>• Order not received</li>
                  </ul>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">⚙️</span>
                    <h3 className="text-lg font-semibold text-gray-900">Technical Support</h3>
                  </div>
                  <ul className="text-gray-600 space-y-2 ml-8">
                    <li>• App not working properly</li>
                    <li>• Payment gateway issues</li>
                    <li>• Account access problems</li>
                    <li>• Website errors</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Center Column - Popular Help Topics & Quick Actions */}
          <div className="xl:col-span-1 animate-slide-up stagger-2 space-y-6">
            {/* Popular Help Topics */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">🔥</span>
                Popular Help Topics
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => toast.info('Redirecting to Order Tracking...', { duration: 2000 })}
                  className="w-full p-3 text-left bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 transition-all flex items-center gap-3"
                >
                  <span className="text-orange-600">📦</span>
                  <div>
                    <p className="font-medium text-gray-900">Where is my order?</p>
                    <p className="text-sm text-gray-500">Track delivery status</p>
                  </div>
                </button>
                
                <button
                  onClick={() => toast.info('Opening refund information...', { duration: 2000 })}
                  className="w-full p-3 text-left bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 transition-all flex items-center gap-3"
                >
                  <span className="text-green-600">💰</span>
                  <div>
                    <p className="font-medium text-gray-900">Refund Status</p>
                    <p className="text-sm text-gray-500">Check refund progress</p>
                  </div>
                </button>

                <button
                  onClick={() => toast.info('Opening payment help...', { duration: 2000 })}
                  className="w-full p-3 text-left bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 transition-all flex items-center gap-3"
                >
                  <span className="text-blue-600">💳</span>
                  <div>
                    <p className="font-medium text-gray-900">Payment Issues</p>
                    <p className="text-sm text-gray-500">Failed payments & billing</p>
                  </div>
                </button>

                <button
                  onClick={() => toast.info('Opening item replacement guide...', { duration: 2000 })}
                  className="w-full p-3 text-left bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition-all flex items-center gap-3"
                >
                  <span className="text-purple-600">🔄</span>
                  <div>
                    <p className="font-medium text-gray-900">Wrong Items Received</p>
                    <p className="text-sm text-gray-500">Report & get replacement</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Quick Order Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-2xl">⚡</span>
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button
                  onClick={() => navigate('/order-tracking')}
                  className="w-full p-4 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-lg font-medium transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span className="text-xl">📍</span>
                  Track My Order
                </button>
                
                <button
                  onClick={() => {
                    const phone = '+918951248413';
                    const message = 'Hi InstaMart! I need urgent help with my recent order. Please assist me immediately.';
                    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
                    toast.success('Opening WhatsApp for urgent help...', { duration: 2000 });
                  }}
                  className="w-full p-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-medium transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span className="text-xl">🚨</span>
                  Report Issue Now
                </button>

                <button
                  onClick={() => {
                    const phone = '+918951248413';
                    const message = 'Hi! I want to speak with a delivery partner about my current order.';
                    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
                    toast.info('Connecting you to delivery support...', { duration: 2000 });
                  }}
                  className="w-full p-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg font-medium transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <span className="text-xl">🏍️</span>
                  Contact Delivery Partner
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Contact Information */}
          <div className="xl:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100 h-full">
              <h3 className="text-2xl font-bold text-gray-900 mb-8">Need Immediate Assistance?</h3>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-orange-100 p-3 rounded-lg">
                      <span className="text-2xl">📞</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Call Us</h4>
                      <a 
                        href="tel:+918951248413" 
                        className="text-orange-600 hover:text-orange-700 font-medium hover:underline transition-all"
                        onClick={() => toast.success('Opening phone dialer...', { duration: 2000 })}
                      >
                        +91 8951248413
                      </a>
                      <p className="text-sm text-gray-500 mt-1">Click to call directly</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-pink-100 p-3 rounded-lg">
                      <span className="text-2xl">✉️</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Email Support</h4>
                      <a 
                        href="mailto:ashleshskumar12@gmail.com?subject=Support Request - InstaMart&body=Hi InstaMart Support Team,%0D%0A%0D%0AI need help with:%0D%0A%0D%0A[Please describe your issue here]%0D%0A%0D%0AThank you!" 
                        className="text-orange-600 hover:text-orange-700 font-medium hover:underline transition-all"
                        onClick={() => toast.success('Opening email client...', { duration: 2000 })}
                      >
                        ashleshskumar12@gmail.com
                      </a>
                      <p className="text-sm text-gray-500 mt-1">Click to send email with template</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-blue-100 p-3 rounded-lg">
                      <span className="text-2xl">⏰</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Support Hours</h4>
                      <p className="text-gray-600">24/7 - Always here for you</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 p-3 rounded-lg">
                      <span className="text-2xl">💬</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">WhatsApp Support</h4>
                      <a 
                        href="https://wa.me/918951248413?text=Hi%20InstaMart%20Support,%0AI%20need%20help%20with%20my%20order.%20%0A%0APlease%20assist%20me.%20Thank%20you!" 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-600 hover:text-green-700 font-medium hover:underline transition-all"
                        onClick={() => toast.success('Opening WhatsApp...', { duration: 2000 })}
                      >
                        Chat with us on WhatsApp
                      </a>
                      <p className="text-sm text-gray-500 mt-1">Quick responses via WhatsApp</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-purple-100 p-3 rounded-lg">
                      <span className="text-2xl">🎧</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Live Chat Support</h4>
                      <button 
                        onClick={() => toast.success('Live chat feature coming soon! Use WhatsApp for now.', { duration: 3000 })}
                        className="text-purple-600 hover:text-purple-700 font-medium hover:underline transition-all"
                      >
                        Start Live Chat
                      </button>
                      <p className="text-sm text-gray-500 mt-1">Instant support via live chat</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="bg-red-100 p-3 rounded-lg">
                      <span className="text-2xl">🚨</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Emergency Support</h4>
                      <a 
                        href="tel:+918951248413"
                        className="text-red-600 hover:text-red-700 font-medium hover:underline transition-all"
                        onClick={() => toast.error('Emergency support: Call immediately for urgent issues!', { duration: 3000 })}
                      >
                        Emergency Hotline
                      </a>
                      <p className="text-sm text-gray-500 mt-1">For critical issues & emergencies</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-yellow-100 p-3 rounded-lg">
                      <span className="text-2xl">📚</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Knowledge Base</h4>
                      <button 
                        onClick={() => navigate('/faq')}
                        className="text-yellow-600 hover:text-yellow-700 font-medium hover:underline transition-all"
                      >
                        Browse Help Articles
                      </button>
                      <p className="text-sm text-gray-500 mt-1">Self-service help documentation</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-indigo-100 p-3 rounded-lg">
                      <span className="text-2xl">🎥</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Video Tutorials</h4>
                      <button 
                        onClick={() => toast.info('Video tutorials are being prepared! Check back soon.', { duration: 3000 })}
                        className="text-indigo-600 hover:text-indigo-700 font-medium hover:underline transition-all"
                      >
                        Watch How-To Videos
                      </button>
                      <p className="text-sm text-gray-500 mt-1">Step-by-step video guides</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="bg-cyan-100 p-3 rounded-lg">
                      <span className="text-2xl">💼</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-900">Business Support</h4>
                      <a 
                        href="mailto:ashleshskumar12@gmail.com?subject=Business%20Support%20Request%20-%20InstaMart&body=Hi%20InstaMart%20Business%20Team,%0D%0A%0D%0AI%20am%20interested%20in%20business%20partnership%20or%20bulk%20orders.%0D%0A%0D%0APlease%20contact%20me%20to%20discuss%20further.%0D%0A%0D%0AThank%20you!"
                        className="text-cyan-600 hover:text-cyan-700 font-medium hover:underline transition-all"
                        onClick={() => toast.success('Opening email for business inquiries...', { duration: 2000 })}
                      >
                        Business Inquiries
                      </a>
                      <p className="text-sm text-gray-500 mt-1">Bulk orders & partnerships</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* How Fast Delivery Works Section */}
        <div className="mb-8 animate-slide-up stagger-3">
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
            <h2 className="text-3xl font-bold text-gray-900 mb-2 text-center">How InstaMart Fast Delivery Works</h2>
            <div className="w-16 h-1 bg-gradient-to-r from-orange-500 to-pink-500 mx-auto mb-8 rounded-full"></div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🛒</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">1. Place Order</h3>
                <p className="text-gray-600">Select products, choose payment method, and confirm your order with delivery address.</p>
              </div>
              
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">⚡</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">2. Quick Processing</h3>
                <p className="text-gray-600">Our team prepares your order within minutes and assigns a delivery partner.</p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🏍️</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">3. Fast Delivery</h3>
                <p className="text-gray-600">Our delivery partner picks up and delivers your order using the fastest route.</p>
              </div>
              
              <div className="text-center">
                <div className="bg-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🎉</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">4. Delivered!</h3>
                <p className="text-gray-600">Receive your order at your doorstep and enjoy your fast delivery experience!</p>
              </div>
            </div>

            <div className="mt-8 p-6 bg-gradient-to-r from-orange-50 to-pink-50 rounded-lg border border-orange-200">
              <div className="text-center">
                <h4 className="text-2xl font-bold text-gray-900 mb-2">⏱️ Average Delivery Time</h4>
                <p className="text-4xl font-black text-orange-600 mb-2">15-30 mins</p>
                <p className="text-gray-600">Most orders delivered within 30 minutes or less!</p>
              </div>
            </div>
          </div>
        </div>

        {/* Support Request Form */}
        <div className="animate-slide-up stagger-2 mb-6">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Form Section */}
            <div className="lg:w-3/4">
              <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Submit a Support Request</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all ${
                        formErrors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                      } ${isSubmitting ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                      placeholder="Enter your full name"
                    />
                    {formErrors.name && (
                      <div className="flex items-center gap-1 mt-1 text-red-600 text-sm">
                        <ExclamationCircleIcon className="w-4 h-4" />
                        {formErrors.name}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all ${
                        formErrors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                      } ${isSubmitting ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                      placeholder="Enter your email"
                    />
                    {formErrors.email && (
                      <div className="flex items-center gap-1 mt-1 text-red-600 text-sm">
                        <ExclamationCircleIcon className="w-4 h-4" />
                        {formErrors.email}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                      Issue Category *
                    </label>
                    <select
                      id="category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all ${isSubmitting ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="general">General Inquiry</option>
                      <option value="order">Order Issues</option>
                      <option value="payment">Payment & Refunds</option>
                      <option value="delivery">Delivery Problems</option>
                      <option value="technical">Technical Support</option>
                      <option value="product">Product Quality</option>
                      <option value="account">Account Issues</option>
                      <option value="feedback">Feedback & Suggestions</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="priority" className="block text-sm font-medium text-gray-700 mb-2">
                      Priority Level *
                    </label>
                    <select
                      id="priority"
                      name="priority"
                      value={formData.priority}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all ${isSubmitting ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                    >
                      <option value="low">Low - General inquiry</option>
                      <option value="medium">Medium - Standard issue</option>
                      <option value="high">High - Urgent problem</option>
                      <option value="critical">Critical - Service affecting</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    required
                      disabled={isSubmitting}
                      maxLength={100}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all ${
                        formErrors.subject ? 'border-red-300 bg-red-50' : 'border-gray-300'
                      } ${isSubmitting ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                      placeholder="Brief description of your issue"
                    />
                    {formErrors.subject && (
                      <div className="flex items-center gap-1 mt-1 text-red-600 text-sm">
                        <ExclamationCircleIcon className="w-4 h-4" />
                        {formErrors.subject}
                      </div>
                    )}
                    <div className="text-right text-xs text-gray-400 mt-1">
                      {formData.subject.length}/100
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Detailed Description *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows="6"
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      disabled={isSubmitting}
                      maxLength={1000}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all resize-none ${
                        formErrors.message ? 'border-red-300 bg-red-50' : 'border-gray-300'
                      } ${isSubmitting ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                      placeholder="Please provide detailed information about your issue, including any error messages, steps you took, and what you expected to happen..."
                    />
                    {formErrors.message && (
                      <div className="flex items-center gap-1 mt-1 text-red-600 text-sm">
                        <ExclamationCircleIcon className="w-4 h-4" />
                        {formErrors.message}
                      </div>
                    )}
                    <div className="text-right text-xs text-gray-400 mt-1">
                      {formData.message.length}/1000
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full py-4 px-6 rounded-lg font-bold transition-all shadow-lg text-lg mb-2 ${
                      isSubmitting
                        ? 'bg-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 transform hover:scale-105'
                    } text-white`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="inline-block animate-spin mr-2 h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
                        Submitting Request...
                      </>
                    ) : (
                      'Submit Support Request 🚀'
                    )}
                  </button>

                  <p className="text-sm text-gray-500 text-center mb-4">
                    * We typically respond within 2-4 hours during business hours
                  </p>
                </form>
              </div>
            </div>
          
            {/* Help & Tips Sidebar */}
            <div className="lg:w-1/4 space-y-6">
              {/* Support Tips */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">💡</span>
                  Support Request Tips
                </h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Be specific about your issue and provide step-by-step details</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Include error messages or screenshots if applicable</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Mention your device/browser information</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-green-500 font-bold">✓</span>
                    <span>Check our FAQ section before submitting</span>
                  </div>
                </div>
              </div>

              {/* Quick Fixes */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">🔧</span>
                  Try These First
                </h3>
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <h4 className="font-semibold text-gray-900 text-sm">App Issues</h4>
                    <p className="text-xs text-gray-600 mt-1">Clear cache, restart app, check internet connection</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                    <h4 className="font-semibold text-gray-900 text-sm">Payment Problems</h4>
                    <p className="text-xs text-gray-600 mt-1">Verify card details, check bank SMS, try different payment</p>
                  </div>
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                    <h4 className="font-semibold text-gray-900 text-sm">Order Tracking</h4>
                    <p className="text-xs text-gray-600 mt-1">Check order ID, verify phone number, wait for SMS updates</p>
                  </div>
                </div>
              </div>

              {/* Request Status */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">📊</span>
                  Request Status
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Your Requests:</span>
                    <span className="font-bold text-gray-900">{JSON.parse(localStorage.getItem('supportRequests') || '[]').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pending:</span>
                    <span className="font-bold text-yellow-600">{JSON.parse(localStorage.getItem('supportRequests') || '[]').filter(r => r.status === 'pending').length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Resolved:</span>
                    <span className="font-bold text-green-600">{JSON.parse(localStorage.getItem('supportRequests') || '[]').filter(r => r.status === 'resolved').length}</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate('/support-admin')}
                  className="w-full mt-4 bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-all text-sm font-medium"
                >
                  View All Requests
                </button>
              </div>

              {/* Fast Response Options */}
              <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="text-2xl">⚡</span>
                  Need Instant Help?
                </h3>
                <div className="space-y-3">
                  <a
                    href="https://wa.me/918951248413?text=Hi%20InstaMart%20Support,%0AI%20need%20urgent%20help!"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full bg-green-500 text-white py-3 px-4 rounded-lg hover:bg-green-600 transition-all text-sm font-medium block text-center"
                    onClick={() => toast.success('Opening WhatsApp for instant help!', { duration: 2000 })}
                  >
                    💬 WhatsApp Support
                  </a>
                  <a
                    href="tel:+918951248413"
                    className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-all text-sm font-medium block text-center"
                    onClick={() => toast.success('Calling support team...', { duration: 2000 })}
                  >
                    📞 Call Support
                  </a>
                </div>
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600 text-center">
                    <span className="font-semibold">Average Response Time:</span><br/>
                    WhatsApp: ~5 minutes<br/>
                    Phone: Immediate<br/>
                    Form: 2-4 hours
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Resources */}
        <div className="mt-8 animate-slide-up stagger-3 pb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100 text-center">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Additional Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="cursor-pointer hover:shadow-lg transition-all p-4 rounded-lg" onClick={() => navigate('/faq')}>
                <div className="text-4xl mb-4">📋</div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">FAQ</h4>
                <p className="text-gray-600">Find answers to commonly asked questions</p>
              </div>
              <div className="cursor-pointer hover:shadow-lg transition-all p-4 rounded-lg" onClick={() => navigate('/contact')}>
                <div className="text-4xl mb-4">📞</div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Contact Us</h4>
                <p className="text-gray-600">Get in touch with our support team</p>
              </div>
              <div className="cursor-pointer hover:shadow-lg transition-all p-4 rounded-lg" onClick={() => navigate('/about')}>
                <div className="text-4xl mb-4">ℹ️</div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">About InstaMart</h4>
                <p className="text-gray-600">Learn more about our platform and services</p>
              </div>
              <div className="cursor-pointer hover:shadow-lg transition-all p-4 rounded-lg border-2 border-blue-200 bg-blue-50" onClick={() => navigate('/support-admin')}>
                <div className="text-4xl mb-4">⚙️</div>
                <h4 className="text-lg font-semibold text-blue-900 mb-2">Admin Panel</h4>
                <p className="text-blue-600">View and manage support requests</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;
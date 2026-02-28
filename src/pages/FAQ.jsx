import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon } from '@heroicons/react/24/outline';

const FAQ = () => {
  const navigate = useNavigate();
  const [openItems, setOpenItems] = useState({});

  const toggleItem = (index) => {
    setOpenItems(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const faqData = [
    {
      category: "Getting Started",
      questions: [
        {
          question: "What is InstaMart?",
          answer: "InstaMart is a modern grocery delivery platform designed to make your shopping experience seamless and convenient. We deliver fresh groceries, daily essentials, and quality products right to your doorstep in minutes. Built with cutting-edge technology, our platform ensures a fast, reliable, and user-friendly shopping experience."
        },
        {
          question: "How do I place an order?",
          answer: "Placing an order is simple! Browse our extensive catalog of products, add items to your cart, select your delivery address, choose a convenient time slot, and complete the payment. Our real-time tracking system keeps you updated throughout the delivery process."
        },
        {
          question: "Do I need to create an account?",
          answer: "Yes, creating an account helps us provide personalized recommendations, save your addresses, track order history, and offer exclusive deals. The registration process is quick and secure with OTP verification."
        }
      ]
    },
    {
      category: "Orders & Delivery",
      questions: [
        {
          question: "How fast is the delivery?",
          answer: "We pride ourselves on lightning-fast delivery! Most orders are delivered within 10-30 minutes, depending on your location and the availability of items. Our advanced logistics system and network of delivery partners ensure quick and reliable service."
        },
        {
          question: "What are your delivery hours?",
          answer: "We operate 7 days a week with extended hours: Monday-Saturday from 6:00 AM to 11:00 PM, and Sunday from 7:00 AM to 10:00 PM. Our goal is to be available when you need us most."
        },
        {
          question: "Can I track my order?",
          answer: "Absolutely! Our real-time order tracking system provides live updates from the moment your order is confirmed until it reaches your doorstep. You can see your order status, delivery partner details, and estimated arrival time."
        },
        {
          question: "What if I'm not available during delivery?",
          answer: "We offer flexible delivery options. You can reschedule your delivery time, provide delivery instructions, or designate someone to receive the order on your behalf. Our delivery partners will also contact you before arriving."
        }
      ]
    },
    {
      category: "Products & Quality",
      questions: [
        {
          question: "What types of products do you offer?",
          answer: "We offer a comprehensive range of fresh groceries including fruits & vegetables, dairy products, bakery items, meat & seafood, pantry staples, household essentials, and personal care products. All sourced from trusted suppliers to ensure quality."
        },
        {
          question: "How do you ensure product freshness?",
          answer: "Quality is our top priority! We maintain a cold chain for perishable items, work directly with local farms and suppliers, conduct regular quality checks, and use advanced inventory management to ensure products are always fresh."
        },
        {
          question: "What if I receive a damaged or wrong item?",
          answer: "We have a hassle-free return and replacement policy. If you receive damaged or incorrect items, simply contact our customer support within 24 hours, and we'll arrange for immediate replacement or refund."
        }
      ]
    },
    {
      category: "Payments & Pricing",
      questions: [
        {
          question: "What payment methods do you accept?",
          answer: "We accept all major payment methods including credit/debit cards, digital wallets, UPI, net banking, and cash on delivery. Our payment gateway is secure and encrypted for your safety."
        },
        {
          question: "Are there any delivery charges?",
          answer: "We offer free delivery on orders above ₹299. For smaller orders, a nominal delivery fee of ₹29 applies. We believe in transparent pricing with no hidden charges."
        },
        {
          question: "Do you offer discounts and promotions?",
          answer: "Yes! We regularly offer exciting deals, seasonal discounts, first-time user offers, and loyalty rewards. Keep an eye on our app for the latest promotions and save big on your grocery shopping."
        }
      ]
    },
    {
      category: "Technical & Platform",
      questions: [
        {
          question: "What technology powers InstaMart?",
          answer: "InstaMart is built with modern web technologies including React.js for the frontend, Flask/Python for the backend, and SQLite for data management. The platform features real-time analytics, intelligent product recommendations, and responsive design for optimal performance across all devices."
        },
        {
          question: "Is the platform mobile-friendly?",
          answer: "Absolutely! Our platform is fully responsive and optimized for mobile devices. Whether you're using a smartphone, tablet, or desktop, you'll enjoy a seamless shopping experience with intuitive navigation and fast loading times."
        },
        {
          question: "How secure is my data?",
          answer: "We take data security seriously. Our platform implements industry-standard encryption, secure payment gateways, regular security audits, and follows best practices for data protection. Your personal and financial information is safe with us."
        },
        {
          question: "Do you have an admin dashboard?",
          answer: "Yes! InstaMart features a comprehensive real-time admin dashboard that provides live analytics, order management, inventory tracking, delivery partner monitoring, and business insights. It's designed for efficient operations and data-driven decision making."
        }
      ]
    },
    {
      category: "Support & Contact",
      questions: [
        {
          question: "How can I contact customer support?",
          answer: "Our dedicated support team is available through multiple channels: email us at ashleshskumar12@gmail.com, call us at +91 8951248413, or use the contact form on our website. We're committed to resolving your queries quickly and efficiently."
        },
        {
          question: "What if I have technical issues with the website?",
          answer: "If you encounter any technical issues, please clear your browser cache, ensure you have a stable internet connection, and try again. If the problem persists, contact our technical support team with details about the issue, and we'll resolve it promptly."
        },
        {
          question: "Can I provide feedback or suggestions?",
          answer: "We love hearing from our customers! Your feedback helps us improve our services. You can share your suggestions through our contact form, email, or during the post-delivery feedback process. Every input is valuable to us."
        }
      ]
    },
    {
      category: "About InstaMart",
      questions: [
        {
          question: "Who developed InstaMart?",
          answer: "InstaMart has been meticulously crafted by S Ashlesh, a passionate developer committed to creating exceptional digital experiences. Every aspect of the platform, from the intuitive user interface to the robust database architecture, has been built with attention to detail and user satisfaction in mind."
        },
        {
          question: "What makes InstaMart different?",
          answer: "InstaMart stands out with its lightning-fast delivery, real-time order tracking, intelligent product recommendations, comprehensive admin analytics, modern responsive design, and commitment to quality. We've combined cutting-edge technology with a customer-first approach."
        },
        {
          question: "What are your future plans?",
          answer: "We're continuously evolving! Our roadmap includes expanding product categories, introducing subscription services, implementing AI-powered personalization, adding more payment options, and expanding to new locations. Stay tuned for exciting updates!"
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50/30 to-pink-50/30 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Back Button */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-orange-600 hover:text-orange-700 mb-8 transition-all group font-bold text-lg"
        >
          <ArrowLeftIcon className="w-6 h-6 group-hover:-translate-x-1 transition-transform" />
          <span>Back to Home</span>
        </button>
        {/* Header Section */}
        <div className="text-center mb-12 animate-slide-up">
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
            Frequently Asked <span className="text-orange-500">Questions</span>
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-pink-500 mx-auto mb-6 rounded-full"></div>
          <p className="text-xl text-gray-600 leading-relaxed">
            Everything you need to know about InstaMart and our services.
          </p>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-8">
          {faqData.map((category, categoryIndex) => (
            <div key={categoryIndex} className="animate-slide-up" style={{animationDelay: `${categoryIndex * 0.1}s`}}>
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-orange-500 to-pink-500 px-6 py-4">
                  <h2 className="text-xl font-bold text-white flex items-center gap-3">
                    <span className="text-2xl">
                      {categoryIndex === 0 && '🚀'}
                      {categoryIndex === 1 && '📦'}
                      {categoryIndex === 2 && '🌱'}
                      {categoryIndex === 3 && '💳'}
                      {categoryIndex === 4 && '⚙️'}
                      {categoryIndex === 5 && '🤝'}
                      {categoryIndex === 6 && '✨'}
                    </span>
                    {category.category}
                  </h2>
                </div>
                
                <div className="p-6">
                  {category.questions.map((faq, questionIndex) => {
                    const itemKey = `${categoryIndex}-${questionIndex}`;
                    return (
                      <div key={questionIndex} className="border-b border-gray-100 last:border-b-0">
                        <button
                          onClick={() => toggleItem(itemKey)}
                          className="w-full py-4 px-2 text-left hover:bg-gray-50 transition-all rounded-lg"
                        >
                          <div className="flex justify-between items-start gap-4">
                            <h3 className="text-lg font-semibold text-gray-900 leading-relaxed">
                              {faq.question}
                            </h3>
                            <span className={`text-2xl transition-transform flex-shrink-0 ${
                              openItems[itemKey] ? 'rotate-180' : ''
                            }`}>
                              ▼
                            </span>
                          </div>
                        </button>
                        
                        {openItems[itemKey] && (
                          <div className="px-2 pb-4 animate-slide-down">
                            <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg">
                              {faq.answer}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Section */}
        <div className="mt-16 animate-slide-up">
          <div className="bg-gradient-to-r from-orange-500 to-pink-500 rounded-xl shadow-xl p-8 text-white text-center">
            <div className="text-5xl mb-4">🤝</div>
            <h3 className="text-2xl font-bold mb-4">Still Have Questions?</h3>
            <p className="text-lg mb-6 opacity-90">
              Our friendly support team is always ready to help you!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <a
                href="mailto:ashleshskumar12@gmail.com"
                className="bg-white/10 hover:bg-white/20 rounded-lg p-4 transition-all transform hover:scale-105"
              >
                <div className="text-2xl mb-2">✉️</div>
                <h4 className="font-bold mb-1">Email Support</h4>
                <p className="text-sm opacity-80">ashleshskumar12@gmail.com</p>
              </a>
              <a
                href="tel:+918951248413"
                className="bg-white/10 hover:bg-white/20 rounded-lg p-4 transition-all transform hover:scale-105"
              >
                <div className="text-2xl mb-2">📞</div>
                <h4 className="font-bold mb-1">Phone Support</h4>
                <p className="text-sm opacity-80">+91 8951248413</p>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
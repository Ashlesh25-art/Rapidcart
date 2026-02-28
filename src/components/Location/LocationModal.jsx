// src/components/location/LocationModal.jsx
import React, { useState } from 'react';
import Modal from '../common/Modal';
import useUI from '../../hooks/useUI';
import useLocation from '../../hooks/useLocation';
import { MapPinIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function LocationModal() {
  const { isLocationModalOpen, closeLocationModal } = useUI();
  const { location, fetchCurrentUserLocation, setLocation } = useLocation();
  const [searchLocation, setSearchLocation] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);

  const handleCurrentLocation = async () => {
    setIsDetecting(true);
    try {
      await fetchCurrentUserLocation();
      closeLocationModal();
    } catch (error) {
      console.error('Failed to get current location:', error);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleManualLocation = () => {
    if (searchLocation.trim()) {
      setLocation({
        name: searchLocation.trim(),
        coordinates: null // In a real app, you'd geocode this
      });
      closeLocationModal();
    }
  };

  const popularLocations = [
    'Mumbai, Maharashtra',
    'Delhi, India',
    'Bangalore, Karnataka',
    'Hyderabad, Telangana',
    'Chennai, Tamil Nadu',
    'Pune, Maharashtra'
  ];

  return (
    <Modal isOpen={isLocationModalOpen} onClose={closeLocationModal} title="Select Delivery Location">
      <div className="space-y-4">
        {/* Current Location Display */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="font-medium text-gray-800">Current Location:</p>
          <p className="text-primary font-semibold">{location.name}</p>
        </div>

        {/* Detect Current Location */}
        <button
          onClick={handleCurrentLocation}
          disabled={isDetecting}
          className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <MapPinIcon className="h-5 w-5 mr-2" />
          {isDetecting ? 'Detecting...' : 'Use Current Location'}
        </button>

        {/* Manual Location Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Or enter location manually:
          </label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={searchLocation}
              onChange={(e) => setSearchLocation(e.target.value)}
              placeholder="Enter your area, city..."
              className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && handleManualLocation()}
            />
            <button
              onClick={handleManualLocation}
              disabled={!searchLocation.trim()}
              className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MagnifyingGlassIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Popular Locations */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Popular locations:
          </label>
          <div className="grid grid-cols-1 gap-2">
            {popularLocations.map((loc, index) => (
              <button
                key={index}
                onClick={() => {
                  setLocation({
                    name: loc,
                    coordinates: null
                  });
                  closeLocationModal();
                }}
                className="text-left px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 hover:text-primary rounded-md transition-colors"
              >
                {loc}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}
// src/context/LocationContext.jsx
import React, { createContext, useState } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [location, setLocation] = useLocalStorage('location', {
    name: 'Select Location',
    coords: null,
  });

  const [addresses, setAddresses] = useLocalStorage('addresses', []);

  // Fetches the user's current location using the browser's Geolocation API
  const fetchCurrentUserLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // In a real app, you would use a reverse geocoding API here
        setLocation({ name: 'Bengaluru, KA', coords: { latitude, longitude } });
      },
      () => {
        alert('Unable to retrieve your location. Please enable location services.');
      }
    );
  };

  const addAddress = (address) => {
    setAddresses((prev) => [...prev, { id: Date.now(), ...address }]);
  };

  return (
    <LocationContext.Provider value={{ location, addresses, fetchCurrentUserLocation, addAddress, setLocation }}>
      {children}
    </LocationContext.Provider>
  );
};
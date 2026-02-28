import React from 'react';
import { Toaster } from 'react-hot-toast';

/**
 * A global component to render toast notifications throughout the app.
 * It configures the default style and position for react-hot-toast.
 * Place this component once in your root layout (e.g., App.jsx).
 */
export default function Notification() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        // Default styles for all toasts
        style: {
          borderRadius: '8px',
          background: '#333',
          color: '#fff',
        },
        // Default options for specific toast types
        success: {
          duration: 3000,
          theme: {
            primary: '#16a34a', // A green color for success
            secondary: 'black',
          },
          iconTheme: {
            primary: '#16a34a',
            secondary: 'white',
          }
        },
        error: {
          duration: 4000,
          theme: {
            primary: '#dc2626', // A red color for errors
            secondary: 'white',
          },
           iconTheme: {
            primary: '#dc2626',
            secondary: 'white',
          }
        },
      }}
    />
  );
}
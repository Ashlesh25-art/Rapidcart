import React from 'react';

/**
 * A simple loading spinner component.
 * Uses Tailwind CSS for styling and a spinning animation.
 */
export default function LoadingSpinner() {
  return (
    <div className="flex justify-center items-center h-full">
      <div
        className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary-500"
        role="status"
        aria-label="loading"
      >
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
}
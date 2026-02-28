import React from 'react';

export default function LoctionModal({ isOpen, onClose, onSelectLocation }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Select Your Location</h2>
        {/* Location selection UI goes here */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Enter your location"
            className="w-full border rounded px-3 py-2"
          />
        </div>
        <div className="flex justify-end space-x-2">
          <button
            className="px-4 py-2 bg-gray-200 rounded"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 bg-orange-500 text-white rounded"
            onClick={() => {
              // Example: onSelectLocation('Sample Location');
              onClose();
            }}
          >
            Select
          </button>
        </div>
      </div>
    </div>
  );
}
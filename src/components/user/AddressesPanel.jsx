import React, { useState, useEffect } from 'react';

export default function AddressesPanel() {
  const [addresses, setAddresses] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newAddress, setNewAddress] = useState({
    type: 'Home',
    address: '',
    city: '',
    state: '',
    pincode: '',
    isDefault: false
  });

  // Load addresses from localStorage
  useEffect(() => {
    const savedAddresses = JSON.parse(localStorage.getItem('addresses') || '[]');
    // Convert simple string addresses to objects if needed
    const formattedAddresses = savedAddresses.map((addr, index) => {
      if (typeof addr === 'string') {
        return {
          id: index + 1,
          type: 'Delivery',
          address: addr,
          city: '',
          state: '',
          pincode: '',
          isDefault: index === 0
        };
      }
      return addr;
    });
    setAddresses(formattedAddresses);
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewAddress(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    const id = addresses.length > 0 ? Math.max(...addresses.map(a => a.id)) + 1 : 1;
    
    // If new address is set as default, update other addresses
    let updatedAddresses = [...addresses];
    if (newAddress.isDefault) {
      updatedAddresses = updatedAddresses.map(addr => ({
        ...addr,
        isDefault: false
      }));
    }
    
    setAddresses([
      ...updatedAddresses,
      { ...newAddress, id }
    ]);
    
    // Reset form
    setNewAddress({
      type: 'Home',
      address: '',
      city: '',
      state: '',
      pincode: '',
      isDefault: false
    });
    setShowAddForm(false);
  };

  const handleRemoveAddress = (id) => {
    setAddresses(addresses.filter(addr => addr.id !== id));
  };

  const handleSetDefault = (id) => {
    setAddresses(addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === id
    })));
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Saved Addresses</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors"
        >
          {showAddForm ? 'Cancel' : 'Add New Address'}
        </button>
      </div>
      
      {showAddForm && (
        <form onSubmit={handleAddAddress} className="bg-gray-50 p-4 rounded-lg mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="type" className="block text-gray-700 mb-1">Address Type</label>
              <select
                id="type"
                name="type"
                value={newAddress.type}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="pincode" className="block text-gray-700 mb-1">PIN Code</label>
              <input
                type="text"
                id="pincode"
                name="pincode"
                value={newAddress.pincode}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label htmlFor="address" className="block text-gray-700 mb-1">Address</label>
            <textarea
              id="address"
              name="address"
              value={newAddress.address}
              onChange={handleInputChange}
              rows="2"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              required
            ></textarea>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label htmlFor="city" className="block text-gray-700 mb-1">City</label>
              <input
                type="text"
                id="city"
                name="city"
                value={newAddress.city}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
            
            <div>
              <label htmlFor="state" className="block text-gray-700 mb-1">State</label>
              <input
                type="text"
                id="state"
                name="state"
                value={newAddress.state}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                required
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                name="isDefault"
                checked={newAddress.isDefault}
                onChange={handleInputChange}
                className="mr-2"
              />
              <span>Set as default address</span>
            </label>
          </div>
          
          <button 
            type="submit"
            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
          >
            Save Address
          </button>
        </form>
      )}
      
      {addresses.length === 0 ? (
        <div className="text-center py-8">
          <h3 className="text-xl font-medium mb-2">No Saved Addresses</h3>
          <p className="text-gray-600">You haven't added any delivery addresses yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map(addr => (
            <div key={addr.id} className="border rounded-lg p-4 relative">
              {addr.isDefault && (
                <span className="absolute top-4 right-4 bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                  Default
                </span>
              )}
              
              <div className="flex items-start mb-2">
                <span className="bg-gray-200 text-gray-800 px-2 py-1 rounded text-sm mr-2">
                  {addr.type}
                </span>
                <div>
                  <p>{addr.address}</p>
                  <p className="text-gray-600">{addr.city}, {addr.state} - {addr.pincode}</p>
                </div>
              </div>
              
              <div className="flex space-x-4 mt-4">
                {!addr.isDefault && (
                  <button 
                    onClick={() => handleSetDefault(addr.id)}
                    className="text-primary hover:text-primary-dark text-sm font-medium"
                  >
                    Set as Default
                  </button>
                )}
                <button 
                  onClick={() => handleRemoveAddress(addr.id)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

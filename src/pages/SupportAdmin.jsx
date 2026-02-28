import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftIcon, EyeIcon, CheckIcon, TrashIcon } from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const SupportAdmin = () => {
  const navigate = useNavigate();
  const [supportRequests, setSupportRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadSupportRequests();
  }, []);

  const loadSupportRequests = () => {
    try {
      const requests = JSON.parse(localStorage.getItem('supportRequests') || '[]');
      setSupportRequests(requests);
    } catch (error) {
      console.error('Error loading support requests:', error);
      toast.error('Failed to load support requests');
    }
  };

  const markAsResolved = (id) => {
    try {
      const updatedRequests = supportRequests.map(req => 
        req.id === id ? { ...req, status: 'resolved', resolvedAt: new Date().toISOString() } : req
      );
      setSupportRequests(updatedRequests);
      localStorage.setItem('supportRequests', JSON.stringify(updatedRequests));
      toast.success('Request marked as resolved');
    } catch (error) {
      toast.error('Failed to update request');
    }
  };

  const deleteRequest = (id) => {
    try {
      const updatedRequests = supportRequests.filter(req => req.id !== id);
      setSupportRequests(updatedRequests);
      localStorage.setItem('supportRequests', JSON.stringify(updatedRequests));
      setSelectedRequest(null);
      toast.success('Request deleted');
    } catch (error) {
      toast.error('Failed to delete request');
    }
  };

  const filteredRequests = supportRequests.filter(req => {
    if (filter === 'all') return true;
    return req.status === filter;
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-purple-50/30 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/help-support')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 transition-all group"
            >
              <ArrowLeftIcon className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
              <span>Back to Help & Support</span>
            </button>
            
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Support Admin Panel</h1>
              <p className="text-gray-600">Manage customer support requests</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4">
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-2xl font-bold text-gray-900">{supportRequests.length}</div>
              <div className="text-sm text-gray-600">Total Requests</div>
            </div>
            <div className="bg-white rounded-lg p-4 shadow-sm">
              <div className="text-2xl font-bold text-yellow-600">
                {supportRequests.filter(r => r.status === 'pending').length}
              </div>
              <div className="text-sm text-gray-600">Pending</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex gap-2">
            {['all', 'pending', 'resolved'].map(status => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg capitalize font-medium transition-all ${
                  filter === status 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-white text-gray-600 hover:bg-blue-50'
                }`}
              >
                {status} ({status === 'all' ? supportRequests.length : supportRequests.filter(r => r.status === status).length})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Requests List */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Support Requests</h2>
            </div>
            
            <div className="max-h-96 overflow-y-auto">
              {filteredRequests.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <p>No support requests found.</p>
                  <p className="text-sm mt-2">Submit a test request from the Help & Support page.</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200">
                  {filteredRequests.map(request => (
                    <div 
                      key={request.id}
                      className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                        selectedRequest?.id === request.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                      onClick={() => setSelectedRequest(request)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-2">{request.subject}</h3>
                          <div className="flex items-center gap-2 mb-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(request.priority)}`}>
                              {request.priority}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                              {request.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">
                            {request.name} • {request.email}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(request.timestamp).toLocaleDateString()} {new Date(request.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                        
                        <div className="flex gap-1 ml-4">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRequest(request);
                            }}
                            className="text-blue-600 hover:text-blue-800 p-1"
                            title="View Details"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          
                          {request.status === 'pending' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                markAsResolved(request.id);
                              }}
                              className="text-green-600 hover:text-green-800 p-1"
                              title="Mark as Resolved"
                            >
                              <CheckIcon className="w-4 h-4" />
                            </button>
                          )}
                          
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteRequest(request.id);
                            }}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Delete"
                          >
                            <TrashIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Request Details */}
          <div className="bg-white rounded-xl shadow-lg overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Request Details</h2>
            </div>
            
            {selectedRequest ? (
              <div className="p-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                    <p className="text-gray-900 font-semibold">{selectedRequest.subject}</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                      <p className="text-gray-900">{selectedRequest.name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <a href={`mailto:${selectedRequest.email}`} className="text-blue-600 hover:underline">
                        {selectedRequest.email}
                      </a>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <p className="text-gray-900 capitalize">{selectedRequest.category}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(selectedRequest.priority)}`}>
                        {selectedRequest.priority}
                      </span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-gray-900 whitespace-pre-wrap">{selectedRequest.message}</p>
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Submitted</label>
                    <p className="text-gray-600">
                      {new Date(selectedRequest.timestamp).toLocaleString()}
                    </p>
                  </div>
                  
                  {selectedRequest.status === 'resolved' && selectedRequest.resolvedAt && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Resolved</label>
                      <p className="text-green-600">
                        {new Date(selectedRequest.resolvedAt).toLocaleString()}
                      </p>
                    </div>
                  )}
                  
                  <div className="flex gap-3 pt-4 border-t">
                    {selectedRequest.status === 'pending' && (
                      <button
                        onClick={() => markAsResolved(selectedRequest.id)}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
                      >
                        <CheckIcon className="w-4 h-4" />
                        Mark as Resolved
                      </button>
                    )}
                    
                    <button
                      onClick={() => deleteRequest(selectedRequest.id)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
                    >
                      <TrashIcon className="w-4 h-4" />
                      Delete Request
                    </button>
                    
                    <a
                      href={`mailto:${selectedRequest.email}?subject=Re: ${selectedRequest.subject}&body=Hi ${selectedRequest.name},%0D%0A%0D%0AThank you for reaching out to InstaMart support.%0D%0A%0D%0A`}
                      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                    >
                      📧 Reply via Email
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                <p>Select a support request to view details</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SupportAdmin;
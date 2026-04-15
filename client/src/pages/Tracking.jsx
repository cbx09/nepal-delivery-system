import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Package, CheckCircle, Truck, ExternalLink } from 'lucide-react';
import api from '../utils/api';

const Tracking = () => {
  const [trackingId, setTrackingId] = useState('');
  const [orderInfo, setOrderInfo] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackingId) return;
    
    setLoading(true);
    setError('');
    setOrderInfo(null);
    try {
      const { data } = await api.get(`/orders/track/${trackingId}`);
      setOrderInfo(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Tracking ID not found');
    } finally {
      setLoading(false);
    }
  };

  const getStepStatus = (statusToMatch, currentStatus) => {
    const statuses = ['Pending', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];
    const currentIndex = statuses.indexOf(currentStatus);
    const matchIndex = statuses.indexOf(statusToMatch);
    
    if (currentIndex > matchIndex) return 'completed';
    if (currentIndex === matchIndex) return 'current';
    return 'upcoming';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 text-brand-600 font-bold text-xl">
            <Truck />
            SajiloTrack
          </div>
          <Link to="/login" className="text-gray-500 hover:text-brand-600 font-medium text-sm flex items-center gap-1">
            Seller Login <ExternalLink size={14} />
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-4">Track Your Order</h1>
          <p className="text-gray-500">Enter your tracking ID below to see real-time updates.</p>
        </div>

        <form onSubmit={handleTrack} className="w-full relative shadow-sm rounded-xl">
          <input
            type="text"
            className="w-full text-lg px-6 py-4 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500 pr-32"
            placeholder="e.g. NP1A2B3CPK"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
          />
          <button 
            type="submit" 
            className="absolute right-2 top-2 bottom-2 bg-brand-600 text-white font-bold px-6 rounded-lg hover:bg-brand-700 transition"
          >
            Track <Search size={18} className="inline ml-1"/>
          </button>
        </form>

        {loading && <div className="mt-8 text-center text-gray-500">Searching...</div>}
        
        {error && (
          <div className="mt-8 bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-center">
            {error}
          </div>
        )}

        {orderInfo && (
          <div className="mt-12 glass-card p-6 sm:p-8">
            <div className="flex justify-between items-start mb-8 pb-8 border-b border-gray-200">
              <div>
                <p className="text-sm text-gray-500 font-medium uppercase tracking-wider mb-1">Order Details</p>
                <h3 className="text-xl font-bold text-gray-900">{orderInfo.trackingId}</h3>
                <p className="text-gray-600 mt-2">To: <span className="font-semibold">{orderInfo.customerName}</span></p>
                <p className="text-gray-600">Product: <span className="font-semibold">{orderInfo.product}</span></p>
              </div>
              <div className="text-right">
                <span className="inline-block px-3 py-1 bg-brand-100 text-brand-800 rounded-full font-bold text-sm mb-2">
                  {orderInfo.status}
                </span>
                <p className="text-sm text-gray-500">COD: <strong className="text-gray-900">NPR {orderInfo.amount}</strong></p>
              </div>
            </div>

            {/* Tracking Progress Bar */}
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              
              {[
                { title: 'Order Confirmed', status: 'Confirmed', icon: <Package size={16}/> },
                { title: 'Shipped', status: 'Shipped', icon: <Truck size={16}/> },
                { title: 'Out for Delivery', status: 'Out for Delivery', icon: <MapPin size={16}/> },
                { title: 'Delivered', status: 'Delivered', icon: <CheckCircle size={16}/> }
              ].map((step, idx) => {
                const stepState = getStepStatus(step.status, orderInfo.status);
                return (
                  <div key={idx} className="relative flex items-center gap-6 mb-8 last:mb-0">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 
                      ${stepState === 'completed' ? 'bg-brand-600 text-white' : 
                        stepState === 'current' ? 'bg-brand-500 text-white ring-4 ring-brand-100' : 'bg-gray-200 text-gray-400'}`}>
                      {step.icon}
                    </div>
                    <div>
                      <h4 className={`font-bold ${stepState !== 'upcoming' ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.title}
                      </h4>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Tracking;

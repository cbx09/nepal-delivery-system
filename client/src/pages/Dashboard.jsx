import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, CheckCircle, Clock } from 'lucide-react';
import api from '../utils/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get('/orders/stats');
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  const statCards = [
    { title: 'Total Orders', value: stats.totalOrders, icon: <Package size={24} />, color: 'bg-blue-100 text-blue-600' },
    { title: 'Pending Orders', value: stats.pendingOrders, icon: <Clock size={24} />, color: 'bg-yellow-100 text-yellow-600' },
    { title: 'Delivered', value: stats.deliveredOrders, icon: <CheckCircle size={24} />, color: 'bg-green-100 text-green-600' },
    { title: 'High Risk Orders', value: stats.highRiskOrders || 0, icon: <Package size={24} />, color: 'bg-red-100 text-red-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
        <Link to="/orders" className="btn-primary flex items-center gap-2">
          <Truck size={18} />
          Create New Order
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {statCards.map((card, idx) => (
          <div key={idx} className="glass-card p-6 flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`p-4 rounded-full ${card.color}`}>
              {card.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{card.title}</p>
              <h3 className="text-3xl font-bold text-gray-900">{card.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="glass-card p-6 border-l-4 border-brand-500">
          <h3 className="text-lg font-bold text-gray-800 mb-2">COD pending to collect</h3>
          <p className="text-4xl font-extrabold text-gray-900">NPR {stats.totalPending.toLocaleString()}</p>
        </div>
        <div className="glass-card p-6 border-l-4 border-green-500">
          <h3 className="text-lg font-bold text-gray-800 mb-2">COD Settled</h3>
          <p className="text-4xl font-extrabold text-gray-900">NPR {stats.totalCollected.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Search, Plus, Edit2, Trash2 } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Search and Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // form state
  const [orderForm, setOrderForm] = useState({
    _id: null, customerName: '', phone: '', address: '', product: '', amount: '', status: 'Pending'
  });

  const fetchOrders = async () => {
    try {
      const { data } = await api.get('/orders');
      setOrders(data);
      setFilteredOrders(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    let result = orders;
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(o => 
        o.customerName.toLowerCase().includes(lowerSearch) || 
        o.phone.includes(searchTerm)
      );
    }
    if (statusFilter) {
      result = result.filter(o => o.status === statusFilter);
    }
    setFilteredOrders(result);
  }, [searchTerm, statusFilter, orders]);

  const openCreateModal = () => {
    setIsEditing(false);
    setOrderForm({ _id: null, customerName: '', phone: '', address: '', product: '', amount: '', status: 'Pending' });
    setShowModal(true);
  };

  const openEditModal = (order) => {
    setIsEditing(true);
    setOrderForm(order);
    setShowModal(true);
  };

  const handleSaveOrder = async (e) => {
    e.preventDefault();
    try {
      if (isEditing) {
        await api.put(`/orders/${orderForm._id}`, orderForm);
      } else {
        await api.post('/orders', orderForm);
      }
      setShowModal(false);
      fetchOrders();
    } catch (error) {
      console.error('Failed to save order', error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/orders/${id}`);
      fetchOrders();
      alert('Order deleted successfully!');
    } catch (error) {
      alert('Failed to delete order: ' + (error.response?.data?.message || error.message));
      console.error('Failed to delete order', error);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      console.error('Failed to change status', error);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Confirmed': 'bg-blue-100 text-blue-800',
      'Shipped': 'bg-purple-100 text-purple-800',
      'Out for Delivery': 'bg-orange-100 text-orange-800',
      'Delivered': 'bg-green-100 text-green-800',
    };
    return <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100'}`}>{status}</span>;
  };

  const statuses = ['Pending', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Manage Orders</h1>
        <button onClick={openCreateModal} className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center">
          <Plus size={18} /> Add Order
        </button>
      </div>

      {/* Search and Filters */}
      <div className="glass-card p-4 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by Name or Phone..." 
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="input-field sm:w-48"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          {statuses.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="glass-card shadow overflow-hidden sm:rounded-lg">
        <ul className="divide-y divide-gray-200">
          {filteredOrders.map((order) => (
            <li key={order._id} className="p-4 hover:bg-gray-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <p className="text-sm font-medium text-brand-600 truncate">{order.trackingId}</p>
                  {getStatusBadge(order.status)}
                  {order.riskScore !== undefined && (
                    <div className="flex flex-col items-start gap-1">
                      <span title="AI Risk Prediction" className={`ml-2 px-2 py-0.5 rounded text-xs font-bold ${order.riskScore > 70 ? 'bg-red-100 text-red-700 border border-red-200' : order.riskScore > 30 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                        {order.riskScore > 70 ? '🔴 High Risk' : order.riskScore > 30 ? '🟡 Medium Risk' : '🟢 Safe'} ({order.riskScore}%)
                      </span>
                      {order.riskScore > 30 && order.riskReason && (
                        <span className="ml-2 text-xs text-red-500 font-medium bg-red-50 px-1 rounded border border-red-100">
                          Reason: {order.riskReason}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                <div className="sm:flex sm:items-center gap-2">
                  <p className="text-sm text-gray-800 font-semibold">{order.customerName}</p>
                  <span className="hidden sm:block text-gray-300">&bull;</span>
                  <p className="text-sm text-gray-500">{order.phone}</p>
                  <span className="hidden sm:block text-gray-300">&bull;</span>
                  <p className="text-sm text-gray-500">{order.product}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex gap-2 items-center text-sm">
                   <select 
                     className="text-xs border border-gray-300 rounded p-1"
                     value={order.status}
                     onChange={(e) => handleStatusChange(order._id, e.target.value)}
                   >
                     {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                </div>
                <span className="text-sm font-bold text-gray-700 w-24 text-right">NPR {order.amount}</span>
                <div className="flex items-center gap-2">
                   <button onClick={() => openEditModal(order)} className="text-gray-400 hover:text-blue-500 transition-colors">
                     <Edit2 size={18} />
                   </button>
                   <button onClick={() => handleDelete(order._id)} className="text-gray-400 hover:text-red-500 transition-colors">
                     <Trash2 size={18} />
                   </button>
                </div>
              </div>
            </li>
          ))}
          {filteredOrders.length === 0 && !loading && (
             <li className="p-8 text-center text-gray-500">No orders match your search criteria.</li>
          )}
        </ul>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6 max-h-screen overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">{isEditing ? 'Edit Order' : 'Create New Order'}</h2>
            <form onSubmit={handleSaveOrder} className="space-y-4">
              <input type="text" placeholder="Customer Name" required className="input-field" 
                value={orderForm.customerName} onChange={e => setOrderForm({...orderForm, customerName: e.target.value})} />
              <input type="text" placeholder="Phone Number" required className="input-field" 
                value={orderForm.phone} onChange={e => setOrderForm({...orderForm, phone: e.target.value})} />
              <textarea placeholder="Delivery Address" required className="input-field" 
                value={orderForm.address} onChange={e => setOrderForm({...orderForm, address: e.target.value})} />
              <input type="text" placeholder="Product Name" required className="input-field" 
                value={orderForm.product} onChange={e => setOrderForm({...orderForm, product: e.target.value})} />
              <input type="number" placeholder="COD Amount (NPR)" required className="input-field" 
                value={orderForm.amount} onChange={e => setOrderForm({...orderForm, amount: e.target.value})} />
              
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
                <button type="submit" className="btn-primary">{isEditing ? 'Update Details' : 'Save Order'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;

const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  trackingId: { type: String, required: true, unique: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  product: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Pending', 'Confirmed', 'Shipped', 'Out for Delivery', 'Delivered'], 
    default: 'Pending' 
  },
  riskScore: { type: Number, default: 0 },
  riskReason: { type: String, default: '' }
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);

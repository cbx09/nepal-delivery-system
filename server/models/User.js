const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['admin', 'seller', 'delivery'], 
    default: 'seller' 
  },
  businessName: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);

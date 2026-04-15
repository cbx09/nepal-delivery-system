const Order = require('../models/Order');
const fs = require('fs');
const path = require('path');
const { RandomForestClassifier } = require('ml-random-forest');

let classifier = null;
try {
  const modelData = fs.readFileSync(path.join(__dirname, '../ml/model.json'), 'utf8');
  classifier = RandomForestClassifier.load(JSON.parse(modelData));
  console.log("ML Risk Model Loaded.");
} catch (e) {
  console.log("ML Risk Model not found, risk scores will be 0.");
}

// Helper to generate tracking ID
const generateTrackingId = () => {
  return 'NP' + Math.random().toString(36).substring(2, 8).toUpperCase() + 'PK';
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private (Seller/Admin)
const createOrder = async (req, res) => {
  try {
    const { customerName, phone, address, product, amount } = req.body;

    if (!customerName || !phone || !address || !product || !amount) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    const trackingId = generateTrackingId();

    let riskScore = 0;
    let riskReason = '';
    
    if (classifier) {
      // Feature extraction (needs to match training logic)
      const phoneValid = phone.length >= 10 && phone.startsWith('98') ? 1 : 0;
      const addressLength = address.length;
      const amountParsed = parseFloat(amount) || 0;
      
      const prediction = classifier.predict([[phoneValid, addressLength, amountParsed]]);
      
      // predict returns [0] or [1] for our classes, we can convert to percentage or just 0/1. 
      // ml-random-forest gives class output directly. Let's just say if fraud class is 1, risk is 95, else 5.
      if (prediction[0] === 1) {
        riskScore = 85 + Math.floor(Math.random() * 15); // 85% to 100%
        
        let reasons = [];
        if (phoneValid === 0) reasons.push("Suspicious Phone Format");
        if (addressLength < 8) reasons.push("Vague Address");
        if (amountParsed > 15000) reasons.push("High COD Amount");
        if (reasons.length === 0) reasons.push("Unusual Order Pattern");
        
        riskReason = reasons.join(', ');
      } else {
        riskScore = Math.floor(Math.random() * 15); // 0% to 15%
      }
    }

    const order = await Order.create({
      trackingId,
      userId: req.user.id,
      customerName,
      phone,
      address,
      product,
      amount,
      riskScore,
      riskReason
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get orders for logged in seller
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'seller') {
      query.userId = req.user.id;
    }
    
    // allow filtering by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // Check if user is owner or admin
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order status
// @route   PUT /api/orders/:id
// @access  Private
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // For now, allow sellers to update status. In a real app, delivery agents would do this.
    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Dashboard stats
// @route   GET /api/orders/stats
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    let matchQuery = {};
    if (req.user.role === 'seller') {
      matchQuery.userId = req.user.id;
    }

    const orders = await Order.find(matchQuery);
    
    let totalOrders = orders.length;
    let pendingOrders = orders.filter(o => o.status === 'Pending').length;
    let deliveredOrders = orders.filter(o => o.status === 'Delivered').length;
    let highRiskOrders = orders.filter(o => o.riskScore > 70).length;
    
    // total cod pending sum vs collected sum
    let totalCollected = orders.filter(o => o.status === 'Delivered').reduce((acc, curr) => acc + curr.amount, 0);
    let totalPending = orders.filter(o => o.status !== 'Delivered').reduce((acc, curr) => acc + curr.amount, 0);

    res.status(200).json({
      totalOrders,
      pendingOrders,
      deliveredOrders,
      highRiskOrders,
      totalCollected,
      totalPending
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get order by tracking ID (public)
// @route   GET /api/orders/track/:trackingId
// @access  Public
const trackOrderPublic = async (req, res) => {
  try {
    const order = await Order.findOne({ trackingId: req.params.trackingId })
      .select('trackingId status customerName product amount updatedAt');

    if (!order) {
      return res.status(404).json({ message: 'Tracking ID not found' });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update order
// @route   PUT /api/orders/:id
// @access  Private
const updateOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const { userId, trackingId, ...updateData } = req.body;
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete order
// @route   DELETE /api/orders/:id
// @access  Private
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await order.deleteOne();

    res.status(200).json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  updateOrderStatus,
  getDashboardStats,
  trackOrderPublic
};

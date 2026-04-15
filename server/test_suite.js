const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./models/User');
const Order = require('./models/Order');

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log("Starting backend tests...");
  let errors = [];
  let globals = {};

  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/nepal-delivery');
    await User.deleteMany({});
    await Order.deleteMany({});
    console.log("DB Cleared!");

    console.log("--- Testing Auth ---");
    
    // Register
    try {
      const res = await axios.post(`${BASE_URL}/auth/register`, {
        fullName: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        businessName: 'Test Business'
      });
      if (!res.data.token) throw new Error("No token returned on register");
      globals.token = res.data.token;
      globals.userId = res.data._id;
      console.log("✅ Register successful");
    } catch(err) { errors.push("Register failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Duplicate Register
    try {
      await axios.post(`${BASE_URL}/auth/register`, {
        fullName: 'Test User 2',
        email: 'test@example.com',
        password: 'password123',
        businessName: 'Test Business 2'
      });
      errors.push("❌ Duplicate Register passed (should have failed)");
    } catch(err) { console.log("✅ Duplicate Register rejected successfully"); }

    // Login
    try {
      const res = await axios.post(`${BASE_URL}/auth/login`, {
        email: 'test@example.com',
        password: 'password123'
      });
      if (!res.data.token) throw new Error("No token returned on login");
      console.log("✅ Login successful");
    } catch(err) { errors.push("Login failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Invalid Login
    try {
      await axios.post(`${BASE_URL}/auth/login`, {
        email: 'test@example.com',
        password: 'wrongpassword'
      });
      errors.push("❌ Invalid Login passed (should have failed)");
    } catch(err) { console.log("✅ Invalid Login rejected successfully"); }

    const authHeaders = { headers: { Authorization: `Bearer ${globals.token}` } };
    
    // Auth Me 
    try {
      const res = await axios.get(`${BASE_URL}/auth/me`, authHeaders);
      if (res.data.email !== 'test@example.com') throw new Error("Mismatch email");
      console.log("✅ Get Me successful");
    } catch(err) { errors.push("Get Me failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    console.log("--- Testing Orders ---");

    // Create Order
    try {
      const res = await axios.post(`${BASE_URL}/orders`, {
        customerName: 'Customer One',
        phone: '1234567890',
        address: 'Kathmandu',
        product: 'Laptop',
        amount: 50000
      }, authHeaders);
      if (!res.data.trackingId) throw new Error("No trackingId");
      globals.orderId = res.data._id;
      globals.trackingId = res.data.trackingId;
      console.log("✅ Create Order successful");
    } catch(err) { errors.push("Create Order failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Fetch orders
    try {
      const res = await axios.get(`${BASE_URL}/orders`, authHeaders);
      if (res.data.length !== 1) throw new Error("Orders count mismatch");
      console.log("✅ Fetch Orders successful");
    } catch(err) { errors.push("Fetch Orders failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Get order by ID
    try {
      const res = await axios.get(`${BASE_URL}/orders/${globals.orderId}`, authHeaders);
      if (res.data._id !== globals.orderId) throw new Error("Order ID mismatch");
      console.log("✅ Get Order by ID successful");
    } catch(err) { errors.push("Get Order by ID failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Update Status
    try {
      const res = await axios.put(`${BASE_URL}/orders/${globals.orderId}/status`, { status: 'Delivered' }, authHeaders);
      if (res.data.status !== 'Delivered') throw new Error("Status not updated");
      console.log("✅ Update Order Status successful");
    } catch(err) { errors.push("Update Order Status failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Dashboard Stats
    try {
      const res = await axios.get(`${BASE_URL}/orders/stats`, authHeaders);
      if (res.data.totalCollected !== 50000) throw new Error("Total collected calculate wrongly");
      console.log("✅ Dashboard Stats successful");
    } catch(err) { errors.push("Dashboard Stats failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Track Order Public
    try {
      const res = await axios.get(`${BASE_URL}/orders/track/${globals.trackingId}`);
      if (res.data.status !== 'Delivered') throw new Error("Public track logic error");
      console.log("✅ Public Tracking successful");
    } catch(err) { errors.push("Public Tracking failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Invalid Tracking ID
    try {
      await axios.get(`${BASE_URL}/orders/track/INVALID123`);
      errors.push("❌ Invalid public tracking passed (should have failed)");
    } catch(err) { console.log("✅ Invalid Public Tracking rejected successfully"); }

    // Delete Order
    try {
      await axios.delete(`${BASE_URL}/orders/${globals.orderId}`, authHeaders);
      console.log("✅ Delete Order successful");
    } catch(err) { errors.push("Delete Order failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    // Check count after delete
    try {
      const res = await axios.get(`${BASE_URL}/orders`, authHeaders);
      if (res.data.length !== 0) throw new Error("Order was not deleted correctly from list");
      console.log("✅ Fetch Orders after delete successful");
    } catch(err) { errors.push("Fetch Orders after delete failed: " + (err.response ? JSON.stringify(err.response.data) : err.message)); }

    console.log("\\n--- Test Results ---");
    if (errors.length > 0) {
      console.error(`❌ ${errors.length} Tests Failed:`);
      errors.forEach(e => console.error(e));
    } else {
      console.log("🎉 All Tests Passed Successfully!");
    }

  } catch(e) {
    console.error("Critical Test Failure: ", e);
  } finally {
    process.exit();
  }
}

runTests();

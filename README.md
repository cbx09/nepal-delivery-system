# 🚚 SajiloTrack (Nepal Delivery Manager)

An advanced, full-stack **SaaS Delivery Management Platform** specifically built for online sellers and ecommerce businesses in Nepal. SajiloTrack streamlines logistics by unifying order management, dynamic tracking, and COD (Cash on Delivery) calculations into one seamless interface.

## 🚀 Key Features

*   **Smart Order Management:** End-to-end CRUD capabilities for seller parcels, ensuring no tracking slip is lost.
*   **AI-Powered Fraud Detection:** Intelligent risk-reasoning algorithm that flags high-risk COD orders based on historical data patterns.
*   **Live Tracking System:** Generates secure real-time tracking links for buyers to trace their deliveries.
*   **Automated COD Calculation:** Accurately processes revenue margins and flags pending settlements for sellers.
*   **Role-based Dashboards:** Beautiful, fast, and highly responsive dashboards tailored for logistics managers and individual online sellers.

## 🛠️ Technology Stack (MERN)

*   **Frontend (Client):** React.js, Tailwind CSS, Vite
*   **Backend (Server):** Node.js, Express.js, JWT Authentication
*   **Database:** MongoDB (Atlas Cloud)
*   **Validation & AI:** Custom algorithmic heuristics for fraud mapping and advanced unit testing suite (`test_suite.js`).

## 📦 How to Run it Locally

### 1. Start the Node/Express Backend
Ensure you have your MongoDB credentials set securely in your `.env` file before booting the server.
```bash
cd server
npm install
npm run dev
```

### 2. Start the React Frontend
```bash
cd client
npm install
npm run dev
```

*Navigate to your local host (usually `http://localhost:5173`) to view the application live.*

---

*Engineered with focus on UX/UI and backend resilience for the Nepalese Courier Market.*

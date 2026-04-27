# ◈ FinTrack — Smart Personal Finance Tracker

> A full-stack MERN application for intelligent personal finance management — built with React, Node.js, Express, and MongoDB.

---

## 📸 Features

| Feature | Description |
|---|---|
| 🔐 Authentication | JWT-based register/login with bcrypt password hashing |
| 💸 Transactions | Add, edit, delete income & expenses with categories |
| 📊 Analytics | Live charts — trend lines, donut, bar (Chart.js) |
| 🎯 Budgets | Set monthly category budgets with visual progress tracking |
| 🔍 Filters | Filter by type, category, and date range with pagination |
| 📱 Responsive | Mobile-first design, works on all screen sizes |
| ⚡ Real-time | Instant UI updates on every action |

---

## 🗂 Project Structure

```
finance-tracker/
├── backend/                    # Node.js + Express REST API
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── models/
│   │   ├── User.js             # User schema (bcrypt, JWT)
│   │   ├── Transaction.js      # Transaction schema + indexes
│   │   └── Budget.js           # Budget schema (unique per category/month)
│   ├── controllers/
│   │   ├── authController.js   # register, login, getMe, updateProfile
│   │   ├── transactionController.js  # CRUD + aggregation summary
│   │   └── budgetController.js # Set/get/delete budgets with spending
│   ├── routes/
│   │   ├── authRoutes.js       # /api/auth/*
│   │   ├── transactionRoutes.js # /api/transactions/*
│   │   └── budgetRoutes.js     # /api/budgets/*
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect middleware
│   ├── .env                    # Environment variables
│   └── server.js               # Express app entry point
│
└── frontend/                   # React 18 SPA
    ├── public/
    │   └── index.html          # Google Fonts: Syne + DM Sans
    └── src/
        ├── components/
        │   ├── Navbar.js       # Sticky glassmorphism navbar
        │   ├── TransactionForm.js  # Add/Edit form with type toggle
        │   ├── TransactionList.js  # Animated list with edit/delete
        │   └── Chart.js        # TrendChart, CategoryDonut, CategoryBar
        ├── pages/
        │   ├── Login.js        # Split-panel login with stats
        │   ├── Register.js     # Register with password strength
        │   └── Dashboard.js    # Main hub — stats, charts, recent tx
        ├── services/
        │   └── api.js          # Axios instance + interceptors
        ├── App.js              # Router + auth state
        └── index.css           # Global dark theme + animations
```

---

## ⚙️ Tech Stack

**Backend**
- Node.js + Express.js
- MongoDB + Mongoose (ODM)
- JWT (jsonwebtoken) — Authentication
- bcryptjs — Password hashing
- express-validator — Input validation
- CORS, dotenv

**Frontend**
- React 18 (Hooks — useState, useEffect, useCallback)
- React Router DOM v6
- Axios (with interceptors)
- Chart.js + react-chartjs-2
- react-hot-toast — Notifications

---

## 🚀 Getting Started

### Prerequisites
- Node.js v16+
- MongoDB (local or [MongoDB Atlas](https://cloud.mongodb.com))

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/finance-tracker.git
cd finance-tracker
```

### 2. Setup Backend
```bash
cd backend
npm install
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/financetracker
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

Start the backend:
```bash
npm run dev      # development (nodemon)
npm start        # production
```

### 3. Setup Frontend
```bash
cd ../frontend
npm install
npm start
```

App runs at → **http://localhost:3000**  
API runs at → **http://localhost:5000**

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET | `/api/auth/me` | Get current user | ✅ |
| PUT | `/api/auth/update` | Update profile | ✅ |

### Transactions
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/transactions` | Get all (paginated, filtered) | ✅ |
| GET | `/api/transactions/summary` | Financial stats + charts data | ✅ |
| POST | `/api/transactions` | Add transaction | ✅ |
| PUT | `/api/transactions/:id` | Update transaction | ✅ |
| DELETE | `/api/transactions/:id` | Delete transaction | ✅ |

### Budgets
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/budgets` | Get budgets + spending | ✅ |
| POST | `/api/budgets` | Create/update budget | ✅ |
| DELETE | `/api/budgets/:id` | Delete budget | ✅ |

---

## 🎨 Design Highlights

- **Dark glassmorphism UI** — frosted glass cards with ambient glow
- **Typography** — Syne (display) + DM Sans (body)
- **Color system** — Purple `#a78bfa`, Green `#34d399`, Red `#f87171`, Amber `#fbbf24`
- **Animations** — smooth page transitions, staggered list reveals
- **Charts** — area trend, donut breakdown, bar comparison

---

## 🔒 Security

- Passwords hashed with bcrypt (salt rounds: 12)
- JWT tokens expire in 7 days
- All private routes protected via middleware
- Input validation with express-validator
- User can only access/modify their own data

---

## 👥 Team

| Member | Role |
|--------|------|
| Member 1 | Backend — API, Database, Auth, Controllers |
| Member 2 | Frontend — UI, Charts, Pages, State Management |

---

## 📄 License

MIT © 2025 FinTrack Team

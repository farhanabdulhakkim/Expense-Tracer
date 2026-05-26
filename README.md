# Premium Full-Stack Expense Tracker (MERN & React Native)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue.svg)](https://www.typescriptlang.org/)
[![Expo](https://img.shields.io/badge/Framework-Expo%20SDK%2054-lightgrey.svg)](https://expo.dev/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2F%20Express-green.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB%20Atlas-emerald.svg)](https://www.mongodb.com/)

A premium, production-grade full-stack personal finance application. This project features a cross-platform **React Native (Expo)** mobile/web client communicating with a secure, stateless **Node.js Express** server. It leverages a structured HSL design token system supporting dark/light theme switching, hardware-accelerated animations (60 FPS), data visualizations, and reporting pipelines.

---

## 📱 Visual Mockups & Showcase
The application utilizes a curated Obsidian Dark Theme matching modern financial applications:

| Screen | Preview |
| :---: | :---: |
| **Premium Dashboard** | ![Dashboard](docs/screenshots/dashboard.png) |
| **Analytics & Health** | ![Analytics](docs/screenshots/analytics.png) |
| **Transaction List** | ![Expenses](docs/screenshots/expenses.png) |
| **Report Export** | ![Export Reports](docs/screenshots/export_modal.png) |

*(Higher resolution mockups can be found under the [docs/screenshots/](docs/screenshots/) directory)*

---

## ✨ Features & Architecture Highlights

### 🎨 Premium UI/UX & Micro Interactions
* **Obsidian Dark & Slate Light Modes**: Instant theme switches powered by global Zustand selectors.
* **Spring Gesture Responses**: Custom touch animations scaling down and bouncing buttons/chips/FAB inputs using `withSpring` via **React Native Reanimated**.
* **Staggered Entry & Layout Shifts**: Transactions and achievement cards slide up in staggered delay loops. Expansions utilize `LinearTransition` layout shifts, avoiding snap shifts.
* **Global Toast System**: Floating transient alert banners sliding down below notches to handle success, info, and error notifications.

### 📊 Financial Intelligence & Chart Engine
* **Circular Budget Utilization Ring**: Custom SVG progress ring dynamically shifting gradients and colors as limits approach.
* **Doughnut Distribution Chart**: Renders category-based percentages (Food, Shopping, Bills, Travel, etc.) dynamically.
* **Area Trend Visualization**: Illustrates month-over-month comparisons.
* **Discipline Health Score**: A dynamic client-side algorithm scoring user spending habits (0-100) based on budget concentration indices.

### 🛡️ Secure API Server & Data pipelines
* **Stateless Auth Routing**: Employs JSON Web Tokens (JWT) inside HTTP authorization headers. Passwords hashed using salted Bcrypt algorithms.
* **Reporting Pipeline**: Node server compiles date ranges into streamed downloadable **CSV tables** or structured printable **PDF summaries**.

---

## 🛠️ Tech Stack

* **Frontend**: React Native, Expo, TypeScript, Zustand (State Store), React Native Reanimated v4 (v3 engine), Victory Native (Charts), React Navigation (Tabs & Stack)
* **Backend**: Node.js, Express, TypeScript, Mongoose ORM, Express Validator (payload validations)
* **Database**: MongoDB Atlas (document cloud cluster)

---

## 📁 Repository Structure
```
Expense_tracker/
├── monthly-expense-backend/     # Node.js Express Server
│   ├── src/
│   │   ├── config/              # MongoDB Atlas config
│   │   ├── controllers/         # Request handling & validations
│   │   ├── middleware/          # JWT authorization interceptor
│   │   ├── models/              # Mongoose collection schemas
│   │   ├── routes/              # Express endpoint routers
│   │   └── app.ts               # Core server coordination
│   ├── tsconfig.json
│   └── package.json
│
├── monthly-expense-mobile/      # React Native Mobile Client
│   ├── src/
│   │   ├── components/          # Reusable components (Skeletons, Charts)
│   │   ├── constants/           # Centralized HSL tokens & themes
│   │   ├── navigation/          # AppNavigator (slide & fade transitions)
│   │   ├── screens/             # Screen pages (Dashboard, Analytics, Profile)
│   │   ├── store/               # Zustand micro-stores (Auth, Theme, Toast)
│   │   └── services/            # Axios API wrappers
│   ├── package.json
│   └── tsconfig.json
│
└── docs/                        # Portfolio artifacts & diagrams
    ├── diagrams/                # System architecture flowcharts
    └── screenshots/             # Interface mockups
```

---

## 🚀 Installation & Local Setup

### Prerequisite
* Install [Node.js](https://nodejs.org/) (v18+ recommended)
* A running MongoDB instance (or MongoDB Atlas connection string)

### 1. Setup Backend
1. Navigate to the backend directory:
   ```bash
   cd monthly-expense-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file inside the backend root folder and configure:
   ```env
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/expense_tracker
   JWT_SECRET=your_super_secure_jwt_secret_phrase
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### 2. Setup Mobile Client
1. Navigate to the mobile directory:
   ```bash
   cd ../monthly-expense-mobile
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify or set your local API endpoint address in `src/services/api.ts` (e.g. `http://localhost:5000/api` for simulators/web or your local machine IP address for physical devices).
4. Run the development build:
   ```bash
   npm run web    # To run on desktop web simulator
   # OR
   npm run start  # Launch Expo CLI for iOS/Android emulators
   ```

---

## 🔌 API Documentation Summary

All endpoints are prefixed with `/api`. Protected routes require the header `Authorization: Bearer <your_jwt_token>`.

### Authentication Router (`/auth`)
* `POST /auth/register`: Create a new account.
* `POST /auth/login`: Return JWT token and profile entity.
* `PUT /auth/profile`: (Protected) Modify user details.

### Expense Tracker Router (`/expenses`)
* `GET /expenses`: (Protected) Fetch user transaction list. Supports filter `timeframe=month|year|all`.
* `POST /expenses`: (Protected) Log a transaction.
* `PUT /expenses/:id`: (Protected) Update a transaction.
* `DELETE /expenses/:id`: (Protected) Remove a transaction.
* `GET /expenses/export`: (Protected) Stream CSV or PDF report files.

### Budgets Router (`/budgets`)
* `GET /budgets/status`: (Protected) Fetch remaining funds and utilization percentages.
* `POST /budgets`: (Protected) Create or update monthly budget limit.

---

## 📈 Roadmap & Core Enhancements
* **Open Banking Integration**: Integrate Plaid API services to support live bank synchronization.
* **Biometric Auth**: Add Apple FaceID / Android Fingerprint verification steps inside the login flow.
* **Budget Forecasting**: Implement simple regression calculations on the client to predict when budget limits will be breached based on historical spend velocities.

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

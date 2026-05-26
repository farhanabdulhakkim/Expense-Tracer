# Project Metrics Summary

A brief, recruiter-friendly summary of the scale and technical complexity of the MERN Expense Tracker application.

---

## 📊 Core Project Metrics

| Metric | Details |
| :--- | :--- |
| **Total Screens** | **8 Screens** (Login, Signup, Splash, Dashboard, Expenses, Analytics, Budget, Profile) |
| **Total Components** | **12 Reusable Components** (AppButton, AppInput, SearchBar, FilterChip, ScreenHeader, ExpenseCard, StatCard, EmptyState, LoadingSkeleton, BudgetProgressRing, CategoryDoughnutChart, SpendingTrendChart) |
| **Total API Endpoints** | **8 Endpoints** (Auth: Register, Login, UpdateProfile; Expenses: Get, Create, Update, Delete, Export; Budgets: Get, Set) |
| **State Stores** | **4 State Stores** (Zustand: useAuthStore, useThemeStore, useFilterStore, useToastStore) |
| **Charts Implemented** | **3 Interactive Visualizations** (Circular Budget Progress Ring, Category Doughnut Chart, Area Spending Trend Chart) |
| **Export Formats** | **2 Document Types** (CSV Data Tables, structured PDF summaries) |
| **Theme Support** | **Full System Theming** (Obsidian Dark Mode, Slate Light Mode) |
| **Platforms Supported** | **Cross-Platform Compatibility** (iOS, Android, Mobile Web, Tablets) |
| **Database Technology** | **MongoDB** (Documents storage utilizing Mongoose schemas) |
| **Authentication Method** | **Stateless JWT Tokens** (Protected HTTP headers with Bcrypt salted hashing) |

---

## 🛠️ Technology Stack Breakdown

### Frontend (Mobile & Web)
* **Core Framework**: React Native v0.81.5 (Expo SDK 54)
* **Language**: TypeScript v5.9.2
* **Navigation**: React Navigation (Native Stack & Bottom Tabs)
* **Animation & Gestures**: React Native Reanimated v4 (v3.13 backend engine), React Native Gesture Handler
* **Data Visualization**: Victory Native (SVG-based rendering)
* **Icons & Vector Arts**: Lucide React Native, Expo Vector Icons (MaterialCommunityIcons, Ionicons)

### Backend (REST API Server)
* **Runtime Environment**: Node.js
* **Framework**: Express.js
* **Language**: TypeScript (compiled to JavaScript via `tsc`)
* **Security & Auth**: Bcrypt (password salting & hashing), JSON Web Tokens (session signing)
* **Validation**: express-validator (body validations & sanitization)
* **CORS**: Secure CORS middleware

### Database
* **Database engine**: MongoDB Atlas (Cloud Cluster)
* **Object Modeling (ORM)**: Mongoose (typed schemas & model queries)

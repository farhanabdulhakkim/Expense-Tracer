# Project Demo Script: Premium Expense Tracker

This script is structured for a **3 to 5 minute live presentation** or **recorded screen share demo** for recruiters, hiring managers, or technical interviewers.

---

## Technical Setup (Before Recording)
* Start the backend server (`npm run dev` in `monthly-expense-backend`).
* Run the mobile app in the Expo client or web simulator (`npm run web` or equivalent in `monthly-expense-mobile`).
* Set the application theme to **Dark Mode** (default) to highlight the premium obsidian theme, custom gradient rings, and soft shadows.
* Make sure you have a test user ready, or register a new one to demonstrate the full lifecycle.

---

## Script Walkthrough

### Part 1: Introduction & Technology Stack (Duration: ~45s)
* **Visuals**: Display the **Login / Signup** Screen.
* **Speaker**: 
  > *"Hi everyone, today I'm demonstrating my Premium Expense Tracker, a full-stack personal finance application. The frontend is built with React Native and Expo using TypeScript, styled with a custom design system token framework. The backend is an Express Node.js REST API with a MongoDB database."*
  >
  > *"Our entry point is this sleek obsidian-themed auth screen. It enforces full JWT stateless session management. I'll login now using my test credentials."*

### Part 2: Premium Dashboard Overview (Duration: ~60s)
* **Visuals**: Click Login. The screen fades smoothly, and the **Dashboard Screen** slides in. Highlight the **Total Spent Card**, **Budget Progress Ring**, and the **Recent Transactions** list.
* **Speaker**: 
  > *"Upon logging in, the user is greeted by a dynamic, recruiter-friendly Dashboard. The hero element at the top is our interactive spending card. It pulls real-time MongoDB data to calculate total spent, monthly budget, and remaining funds."*
  >
  > *"Inside is a custom SVG Budget Progress Ring that visually scales and changes color gradients based on budget utilization. Below, we see staggered card animations showing transaction stats, customized smart insights, and a list of our latest transactions."*

### Part 3: Expense Management Lifecycle (Duration: ~60s)
* **Visuals**: Tap the FAB (Plus button) at the bottom right. The **Add Expense Screen** slides up from the bottom. Input amount (e.g. `1200`), Title (e.g. `Weekly Groceries`), Select `Food` category, and tap "Save Expense".
* **Speaker**: 
  > *"Now let's demonstrate adding a new expense. When I press the floating action button, it shrinks slightly with spring physics and opens the entry form."*
  >
  > *"I'll log an expense of ₹1,200 for 'Weekly Groceries' under the Food category. Watch what happens when I save. A custom top-floating Toast notification slides down from the notch area to give immediate, non-intrusive feedback, and the item is smoothly added to the database."*
  >
  > *"If I tap the new transaction, it expands with Reanimated layouts, allowing me to view details, edit the amount, or delete the record. The surrounding list items slide up automatically using spring layout transitions."*

### Part 4: Intelligent Analytics & Budgets (Duration: ~45s)
* **Visuals**: Navigate to the **Analytics** tab. Highlight the **Doughnut Distribution Chart**, **Spending Trend line**, **Health Score Card**, and **Spending Velocity**.
* **Speaker**: 
  > *"Next is the Analytics center. Rather than listing simple counts, this screen acts as financial intelligence. The doughnut chart displays category distributions, and the velocity metrics show daily, weekly, and monthly averages."*
  >
  > *"Here is the Spending Health Score card, calculating a dynamic discipline score out of 100 based on budget limits and transaction patterns. All cards load with a pulsing shimmer skeleton when fetching data."*

### Part 5: Profile & Report Exporting (Duration: ~45s)
* **Visuals**: Navigate to the **Profile** tab. Click "Export Reports". Select CSV format and "Current Month" range, then click "Download Report". Show the Toast feedback.
* **Speaker**: 
  > *"Finally, we have the Profile and Account Center. It displays member history, unlocked achievements (like 'Budget Keeper'), and preferences like pushing notifications or toggling the global theme from dark to light mode."*
  >
  > *"Let's test the Export Center. If I click 'Export Reports', select CSV or PDF format, and set a timeframe, the system launches an asynchronous query, streaming the formatted report for immediate download. The Toast confirms the export start."*
  >
  > *"This concludes the demo of this portfolio-ready MERN Expense Tracker. Thank you!"*

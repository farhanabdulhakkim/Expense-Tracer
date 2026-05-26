# Technical Interview Preparation Guide - MERN Expense Tracker

This document provides a list of highly probable technical interview questions regarding the architecture, performance, security, and state choices made in this project, accompanied by concise professional responses.

---

## 1. Full-Stack MERN Architecture
### Q: Why did you choose a monolithic repository structure split into `monthly-expense-mobile` and `monthly-expense-backend`?
**A:** This decoupled architecture separates concerns. The backend is a stateless RESTful service that can scale independently, while the frontend is a React Native client that communicates entirely over JSON-based HTTP requests. Having them in separate directories allows for independent linting, distinct dependency configuration (`package.json`), and separate deployment pipelines.

### Q: Explain the backend folder structure.
**A:** The backend is organized around the **Controller-Service-Model** pattern:
* `routes/` intercept client HTTP requests and bind them to controller functions.
* `controllers/` unpack request payloads, validate inputs, manage responses, and delegate logic.
* `middleware/` intercepts requests to verify authentication (JWT verify) or configure security policies.
* `models/` define MongoDB collection schemas (User, Expense, Budget) using Mongoose ORM.

---

## 2. JWT Authentication
### Q: How is stateless authentication structured in this application?
**A:** Authentication relies on **JSON Web Tokens (JWT)**:
1. When a user logs in, their password hash is verified with `bcrypt.compare`.
2. Upon success, the server signs a payload containing the `userId` with a secret key (`JWT_SECRET`) and returns the token.
3. The React Native client saves the token in a global **Zustand store** and local storage (`AsyncStorage`).
4. Subsequent API calls include the token in the `Authorization` header (`Bearer <token>`).
5. An authorization middleware on the server intercepts requests, parses the header, verifies the token, and attaches `req.userId` to the request object.

### Q: Why not use cookie-based sessions instead of JWT?
**A:** Mobile platforms (iOS and Android) do not handle standard web HTTP-only cookies natively in the same way standard browsers do. Using JWT in HTTP headers is the industry-standard approach for securing mobile APIs, as it provides stateless, domain-agnostic request authentication.

---

## 3. Zustand State Management
### Q: Why did you choose Zustand over Redux or React Context?
**A:** Zustand was selected for three core reasons:
1. **Less Boilerplate**: It requires minimal setup compared to Redux, removing the need for actions, reducers, and dispatch wrappers.
2. **Selective Rerendering**: Components select exactly the state slices they need (e.g. `useThemeStore(state => state.isDarkMode)`). React will only rerender the component if that specific slice changes, preventing the global rerendering issues common in React Context.
3. **No Provider Wrappers**: Zustand stores are simple hooks that can be invoked anywhere in the component tree without nesting the entire app in Provider wrappers.

---

## 4. Analytics & Financial Health Logic
### Q: How is the Spending Health Score calculated without AI/backend changes?
**A:** The score (0–100) is calculated dynamically on the client using rule-based metrics across three components:
1. **Budget Utilization (30%)**: High scores are given for staying under 60% of the budget limit, sliding down to 0% if the budget is exceeded.
2. **Concentration Index (30%)**: Assesses risk. If a single category (like shopping) accounts for >50% of overall spending, the score is penalized.
3. **Velocity Deviations (30%)**: Compares average transaction size with the largest transaction to detect outlier luxury expenditures.

---

## 5. Budget Tracking & Progress Rings
### Q: How is the SVG Budget Progress Ring implemented?
**A:** The progress ring is built using **react-native-svg** with a circular `<Path>` element. The filling visual effect is achieved by manipulating the `strokeDasharray` and `strokeDashoffset` properties:
* `strokeDasharray` represents the circle's circumference ($2 \times \pi \times r$).
* `strokeDashoffset` is calculated as $\text{circumference} \times (1 - \text{percentage})$.
We animate this offset dynamically using Reanimated or standard CSS transitions.

---

## 6. Export Report Pipeline
### Q: How does the server generate and stream CSV and PDF files?
**A:** 
* **CSV Exports**: The server fetches transaction logs based on the token and date range, transforms the JSON rows into raw CSV strings (using character-separated mappings), and streams them using custom headers (`Content-Type: text/csv`).
* **PDF Exports**: The server maps the data rows into a printable HTML format and streams it, allowing the client to trigger native OS print-to-file handlers.

---

## 7. Performance Optimizations
### Q: How did you fix performance drops when displaying large transaction lists?
**A:** I applied three main optimizations:
1. **Recycler List**: Replaced scrollable container views with `FlatList` which recycles cells outside the viewport, reducing active DOM/native node footprint.
2. **Memoization**: Applied `useMemo` hooks to search filters and sorting algorithms, preventing complex array recalculations during input typing.
3. **Render Pruning**: Wrapped atomic items like `ExpenseCard` and `FilterChip` in `React.memo` to skip redundant child renders when parent components update.

---

## 8. Scalability & System Resiliency
### Q: How would you scale this system to support 50,000 active users?
**A:** 
1. **Database Indexing**: Add compound indexes in MongoDB on `userId` and `createdAt` keys for expenses since query lookups filter by user and date.
2. **Redis Caching**: Cache recurrent queries like `getBudgetStatus` and `getCategorySummary` in memory, invalidating only when a new transaction is logged.
3. **Connection Pooling**: Tweak MongoDB connection limits and spin up replica sets to balance read/write operations.
4. **Backend Clustering**: Containerize the server with Docker and deploy behind an Nginx load balancer to distribute traffic across multiple Node.js runtime instances.

---

## 9. Future Roadmap & Enhancements
### Q: What would be your next steps to enhance this product?
**A:** 
1. **OAuth integration**: Support social logins (Google, Apple) to simplify registration.
2. **Plaid/UPI Syncing**: Connect open banking APIs (like Plaid) to automatically synchronize live transactions, removing manual input overhead.
3. **Scheduled Reminders**: Implement cron jobs to send push alerts when approaching 80% budget utilization.

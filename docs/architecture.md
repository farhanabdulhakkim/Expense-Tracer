# System Architecture Documentation

This document describes the design patterns, data flows, validation layers, state stores, and database schemas of the Expense Tracker application.

---

## 1. High-Level Architecture Diagram
The application follows a decoupled client-server architecture. The React Native mobile application communicates asynchronously via JSON payloads over HTTPS with the Node.js Express server.

```mermaid
graph TD
    subgraph Client ["React Native Client (Expo)"]
        UI["UI Screens & Components"]
        Nav["React Navigation (Stack/Tabs)"]
        Zustand["Zustand Global Stores"]
        Reanimated["Reanimated UI Thread (60fps)"]
    end

    subgraph Server ["Express Node.js Server"]
        Routes["API Router /routes"]
        AuthMD["Auth Middleware"]
        Controller["Controllers"]
        Service["Database Queries (Mongoose)"]
    end

    subgraph Database ["Database Layer"]
        MongoDB[("MongoDB Atlas")]
    end

    UI --> Nav
    UI --> Zustand
    UI --> Reanimated
    Nav --> Routes
    Routes --> AuthMD
    AuthMD --> Controller
    Controller --> Service
    Service --> MongoDB
```

---

## 2. Frontend Architecture (Mobile Client)

### Technology Selection
* **React Native & Expo**: Enables single-codebase development targeting iOS, Android, and Web platforms.
* **TypeScript**: Enforces strong typing for API interfaces, store states, and component properties.
* **Zustand**: Selected for state management instead of Redux or React Context. Zustand handles async operations without boilerplate and uses selectors to prevent unnecessary rerenders.
* **React Native Reanimated**: Handles hardware-accelerated animations (such as button springs, staggered entrances, and list shifts) directly on the UI thread, ensuring a constant 60 FPS experience.

### State Store Flow
All global states are separated into micro-stores in `src/store/`:
1. `useAuthStore.ts`: Coordinates JWT sessions, token validation, user profile state, and login/logout tasks.
2. `useThemeStore.ts`: Manages theme switches (Obsidian Dark vs Slate Light) and synchronizes choice in local `AsyncStorage`.
3. `useFilterStore.ts`: Coordinates timeframe settings (month, year, all-time) across Dashboard, Expenses, and Analytics.
4. `useToastStore.ts`: Manages a message queue to display top-sliding Toast banners.

```mermaid
sequenceDiagram
    participant User
    participant Component
    participant ZustandStore
    participant AsyncStorage
    participant API

    User->>Component: Triggers Theme Toggle
    Component->>ZustandStore: Calls toggleTheme()
    ZustandStore->>AsyncStorage: Saves theme key ("isDarkMode")
    ZustandStore-->>Component: Emits state change (isDarkMode: true)
    Component->>Component: Rerenders with new theme colors
```

---

## 3. Backend Architecture (REST API)

### Folder Hierarchy
The Express API utilizes a modular, controller-service pattern in `src/`:
* `app.ts`: Coordinates MongoDB connections, CORS, security parser middleware, and binds root route controllers.
* `routes/`: Maps paths to HTTP methods and binds middleware logic.
* `controllers/`: Translates payloads, validates body schemas using `express-validator`, and sends standard response codes.
* `middleware/`: Houses token authorization rules.
* `models/`: Manages MongoDB collections via Mongoose.

### Request Lifecycle Flow
```mermaid
flowchart TD
    Request["Client HTTP Request"] --> Router["Express Router"]
    Router --> CheckAuth{"Protected Route?"}
    CheckAuth -- Yes --> AuthMiddleware["Auth Middleware (JWT Verify)"]
    CheckAuth -- No --> Validation["Request Sanitization & Validation"]
    AuthMiddleware --> |Valid Token| Validation
    AuthMiddleware --> |Invalid Token| AuthErr["401 Unauthorized Response"]
    Validation --> |Valid Payload| Controller["Controller Handler"]
    Validation --> |Invalid Inputs| ValErr["400 Bad Request (JSON Errors)"]
    Controller --> DBQuery["Mongoose DB Query"]
    DBQuery --> Response["200/201 Success Response"]
```

---

## 4. Database Schema Design (MongoDB Model)

The database consists of three Mongoose collections: **Users**, **Expenses**, and **Budgets**.

### Users Collection
* `name` (String, required): Full username.
* `email` (String, required, unique): Unique login identifier.
* `password` (String, required): Hashed password (Bcrypt).
* `createdAt` (Date): Registration timestamp.

### Expenses Collection
* `userId` (ObjectId, ref: 'User', required): Links the transaction to a user.
* `title` (String, required): Description of the expense.
* `amount` (Number, required): Numeric transaction value.
* `category` (String, required): Category label (Food, Travel, Bills, Shopping, Entertainment, Others).
* `spentFor` (String, required, enum: ['Self', 'Others']): Specifies beneficiary.
* `type` (String, required, default: 'expense'): Transaction type.
* `createdAt` (Date): Expense creation timestamp.

### Budgets Collection
* `userId` (ObjectId, ref: 'User', required): Links the budget boundary to a user.
* `amount` (Number, required): Numeric monthly limit.
* `month` (Number, required): Month index (1-12).
* `year` (Number, required): Year identifier.

---

## 5. Flow Details

### Authentication Flow
```mermaid
sequenceDiagram
    participant MobileClient as Client
    participant APIServer as API Server
    participant Database as MongoDB

    Client->>APIServer: POST /auth/login {email, password}
    APIServer->>Database: Find User by Email
    Database-->>APIServer: Return User Object (Hashed Password)
    APIServer->>APIServer: Compare passwords with Bcrypt
    APIServer->>APIServer: Sign stateless JWT token
    APIServer-->>Client: Return Token & User profile {token, user}
    Client->>Client: Save Token in Zustand & AsyncStorage
```

### Expense Lifecycle (CRUD)
1. **Create**: User submits form. Backend validates inputs via `express-validator`, inserts the document into MongoDB, and returns the entity. Client adds the card to the list with slide-up animations.
2. **Read**: Screen pulls expenses via `GET /expenses?timeframe=month`. Mongoose performs a filtered fetch based on `req.userId` and the date boundaries.
3. **Update**: Form fetches existing record details, submits changes via `PUT /expenses/:id`, and refreshes the Dashboard.
4. **Delete**: User clicks delete. Client launches `DELETE /expenses/:id`. Mongoose removes the document, and the client list layout animates the remaining items sliding upwards.

### Budget Utilization Flow
* When the Dashboard loads, it calls `GET /budgets/status`.
* The server calculates:
  $$\text{Spent} = \sum (\text{Expenses in current month/year})$$
  $$\text{Remaining} = \text{Budget Limit} - \text{Spent}$$
  $$\text{Percentage} = \left( \frac{\text{Spent}}{\text{Budget Limit}} \right) \times 100$$
* These stats are mapped directly into the custom SVG progress ring on the frontend.

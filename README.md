# Traveloop 2.0 ✈️

> **Premium travel planning, simplified.** <br/>
> The premier toolkit for route mapping, day-by-day itineraries, and real-time budget intelligence. Experience travel planning that feels like a modern SaaS.

---

## 📖 Project Overview

Traveloop is a high-end, full-stack travel planning platform designed to replace chaotic spreadsheets and fragmented notes. Built with a focus on premium aesthetics and fluid interactions, it provides users with a cohesive workspace to build trips, map routes, and monitor their budget in real-time. 

Whether you're organizing a weekend getaway or a multi-country expedition, Traveloop delivers a cinematic, highly responsive experience that brings precision to your travel logistics.

## ✨ Core Features

### 🔐 Authentication & Security
* **JWT-Based Flow:** Secure signup and login workflows.
* **Protected Routes:** Frontend router guards to protect user data.
* **Mock Dev Mode:** Ability to bypass auth for rapid UI development using localized `.env` flags.

### 📊 Premium Dashboard
* **Data Visualization:** Interactive budget breakdowns and momentum tracking using `Recharts`.
* **SaaS-Grade UI:** Deep blacks, minimal glassmorphism, and strict typographic hierarchy.
* **Cinematic Motion:** Smooth page transitions, hover states, and micro-animations via `Framer Motion`.

### 🗺️ Intelligent Itinerary Builder
* **Interactive Timeline:** Build day-by-day itineraries with a visual route flow.
* **Drag-and-Drop:** Fluidly reorder cities and activities using `@dnd-kit`.
* **Activity Polish:** Detailed activity cards with timeline indicators and rich highlighting.

### 💰 Real-Time Budget Analytics
* **Live Calculation Engine:** Budget remaining and spending metrics recalculate instantly as you drag or edit activities.
* **Financial Widgets:** Premium rolling number transitions for financial data.
* **Cost Splitting:** Detailed breakdowns of spending vs. total allocated budgets per city.

---

## 🛠️ Technology Stack

**Frontend**
* **Framework:** React 19 + Vite + TypeScript
* **Styling:** Tailwind CSS (Custom Dark/Glassmorphism theme)
* **Animation:** Framer Motion
* **Charts:** Recharts
* **Interactions:** `@dnd-kit/core` & `@dnd-kit/sortable`
* **Routing:** React Router DOM v7

**Backend**
* **Framework:** Node.js + Express.js + TypeScript
* **Database:** PostgreSQL
* **ORM:** Prisma
* **Authentication:** JSON Web Tokens (JWT) & bcryptjs
* **Security:** Helmet & CORS

---

## 📐 Architecture Overview

Traveloop follows a clean, decoupled monorepo structure:

*   **The Client (`/client`):** A strictly typed React SPA. Global state is managed via React Context (`AuthProvider`, `ItineraryProvider`), creating a centralized source of truth for the highly interactive drag-and-drop builder and real-time budget engine.
*   **The Server (`/server`):** A robust Express API. It utilizes Prisma as the ORM to interact with a PostgreSQL database, providing secure authentication endpoints and data retrieval for the dashboard.
*   **The Bridge:** The frontend communicates with the backend via a centralized `axios` instance configuration, allowing for seamless JWT token management.

---

## 📂 Folder Structure

```text
traveloop/
├── client/                     # Frontend React Application
│   ├── src/
│   │   ├── components/         # Reusable UI, Auth, Budget, and Itinerary components
│   │   ├── hooks/              # Custom React hooks (useAuth, useItinerary)
│   │   ├── layouts/            # AppLayout and AuthLayout wrappers
│   │   ├── lib/                # Utilities and mock data generators
│   │   ├── pages/              # Main view components (Dashboard, Builder, Analytics)
│   │   ├── providers/          # React Context Providers
│   │   ├── routes/             # React Router configuration & Protected Routes
│   │   └── services/           # Axios API services
│   ├── .env.development.local  # Local frontend environment flags
│   └── package.json
│
└── server/                     # Backend Express API
    ├── prisma/
    │   ├── schema.prisma       # Database schema
    │   └── seed.ts             # Database seeding script
    ├── src/
    │   ├── lib/                # Server utilities and env validation
    │   ├── middleware/         # Auth and error handling middlewares
    │   ├── routes/             # Express route controllers (auth, dashboard)
    │   └── index.ts            # Server entry point
    ├── .env                    # Backend environment variables
    └── package.json
```

---

## 🚀 Setup Instructions

Follow these steps to run the project locally.

### Prerequisites
* **Node.js** (v18+ recommended)
* **PostgreSQL** installed and running locally.

### 1. Database Setup
Ensure PostgreSQL is running and create a local database named `traveloop`.

### 2. Backend Configuration
Navigate to the server directory:
```bash
cd server
```

Install dependencies:
```bash
npm install
```

Create a `.env` file in the `server` directory and add your credentials:
```env
DATABASE_URL="postgresql://<USERNAME>:<PASSWORD>@localhost:5432/traveloop?schema=public"
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=super_secret_key_change_me
```

Initialize Prisma and run migrations:
```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed      # Optional: seeds the DB with initial test data
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Configuration
Open a new terminal and navigate to the client directory:
```bash
cd client
```

Install dependencies:
```bash
npm install
```

Configure development environment variables by creating `.env.development.local`:
```env
# Optional: Set to "true" to bypass backend auth for rapid UI testing
VITE_MOCK_AUTH=false
```

Start the frontend development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## 📡 API Routes Overview

*   `POST /api/auth/register`: Create a new user account.
*   `POST /api/auth/login`: Authenticate and receive a JWT.
*   `GET /api/auth/me`: Retrieve current authenticated user profile.
*   `GET /api/dashboard`: Fetch trip and budget summaries for the authenticated user.

---

## 🔮 Future Improvements

1.  **Deep Relational Persistence:** Expand the Prisma schema to fully map and persist complex nested itinerary structures (Days -> Cities -> Activities).
2.  **Collaborative Planning:** Introduce WebSockets to allow multiple users to edit the same itinerary simultaneously in real-time.
3.  **Map Integration:** Integrate Mapbox or Google Maps APIs to visualize the generated routes and calculate actual travel distances between drag-and-dropped activities.

---

## 🚀 Deployment Notes

*   **Database:** Can be hosted on Supabase, Neon, or Railway.
*   **Backend:** Easily deployable to platforms like Render, Heroku, or Railway. Ensure `DATABASE_URL` and `JWT_SECRET` are securely configured in the production environment.
*   **Frontend:** The Vite build (`npm run build`) generates highly optimized static files that can be deployed to Vercel, Netlify, or Cloudflare Pages.

---

## 📄 License

This project is licensed under the MIT License.

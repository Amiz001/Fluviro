# Project Name – SE3040 Application Frameworks
<p align="center">
  <img src="./frontend/public/fluviro.png" alt="Fluviro Logo" width="240" />
</p>

<h1 align="center">Fluviro — Smart Water Conservation & Quality Management</h1>

<p align="center">
  A full-stack MERN platform for monitoring household water consumption, estimating utility bills, analyzing water quality and pollution impact, and managing weather-aware conservation reminders.
</p>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Setup Instructions](#setup-instructions)
- [API Endpoint Documentation](#api-endpoint-documentation)
- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview
## Overview

> This web application helps users to monitor water usage, set consumption limits, and calculate water costs. The system includes a water quality management module that evaluates user activities and provides a pollution impact score. It also features a reminder system powered by real-time weather data to help users manage usage efficiently, along with secure user management using JWT-based session handling.
**Fluviro** (built for **SE3040 Application Frameworks**) helps households and administrators track water usage across smart or manual water meters, stay within daily consumption targets, estimate monthly bills from tiered tariff rates, evaluate water quality based on daily activities, and receive timely weather-aware conservation alerts.

---

## Setup Instructions
## Key Features

### User & Access Management
- **JWT Authentication & Role-Based Access**: Separate `user` and `admin` portals with protected routes.
- **Account Security**: Email verification codes, password reset via email, password strength validation, and password updates.
- **Profile Management**: User profile updates and profile photo uploads backed by Multer and Cloudinary.

### Water Usage & Meter Tracking
- **Multi-Meter Support**: Register and manage multiple water meters per user with location coordinates.
- **Meter Reading Logs**: Record, edit, delete, and filter meter readings.
- **Consumption Analytics**: Daily, weekly, monthly, and 6-month trend visualizations, plus usage pattern analysis and Google Maps heatmap visualization.
- **Usage Limits**: Configure daily consumption limits per meter with automatic `Below` / `Exceeded` status tracking.

### Billing & Tariff Management
- **Tiered Water Rate Calculation**: Admin-configurable tariff slabs (`minUnit`, `maxUnit`, `rate`, `serviceCharge`).
- **Monthly Bill Estimation**: Calculates monthly usage and estimated or confirmed bills from meter readings.
- **PDF Bill Export**: Generate and download formatted A4 water bill statements using `jsPDF`.

### Water Quality & Eco Insights
- **Activity Catalog & Logging**: Track daily water-related activities across `cleaning`, `kitchen`, `outdoor`, and `personal` categories along with method and detergent usage.
- **Pollution & Water Quality Scoring**: Evaluates activity pollution impact, tracks reusable vs. non-reusable water volume, and computes a daily household water quality score (`0–10`, classified as `good`, `moderate`, or `poor`).
- **AI Eco-Friendly Suggestions**: Generates practical water-saving and pollution-reduction recommendations for logged user activities.

### Weather-Aware Reminders & Community
- **Scheduled Reminders**: Create, edit, and manage water conservation reminders scheduled with `node-cron`.
- **Rain-Triggered Alerts**: Integrates with OpenWeather current and forecast APIs to trigger weather-aware notifications.
- **Notifications & Email Alerts**: Real-time in-app notification center plus HTML email alerts via Nodemailer (SMTP App Password or Gmail OAuth2).
- **Conservation Leaderboard**: Ranks households by water savings to encourage sustainable habits.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 7, Tailwind CSS v4, React Router v7, Axios, Recharts, Framer Motion, Lucide React, React Icons, `@react-google-maps/api`, Schedule-X, React Big Calendar, `jsPDF`, `html2canvas`, SweetAlert2, `jwt-decode` |
| **Backend** | Node.js (ES Modules), Express 5, MongoDB, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `express-validator`, Multer, Cloudinary, Nodemailer, `googleapis`, `node-cron`, Luxon, Moment Timezone, OpenAI SDK (Hugging Face router) |
| **Testing** | Jest 30, Babel Jest, Supertest, `mongodb-memory-server`, `node-mocks-http` |

---

## Project Structure

```text
SE3040-Water-Conservation/
├── backend/
│   ├── config/          # Database connection & Cloudinary configuration
│   ├── constants/       # Shared constants
│   ├── controllers/     # Request handlers for users, meters, bills, quality, reminders, etc.
│   ├── middleware/      # JWT auth guards & Multer upload middleware
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic (AI suggestions, billing, email, weather reminders, quality, usage)
│   ├── tests/           # Jest controller test suites
│   ├── utils/           # Geocode, pollution calculator, AI parser, date/usage helpers
│   ├── server.js        # Express app entry point
│   └── vercel.json      # Vercel serverless config for backend
├── frontend/
│   ├── public/          # Static assets (logo, favicon, hero artwork)
│   ├── src/
│   │   ├── components/  # Reusable UI, navigation, heatmaps, reminder cards & modals
│   │   ├── context/     # Auth context and provider
│   │   ├── hooks/       # Custom hooks (useAuth)
│   │   ├── pages/       # Public, user, and admin screens
│   │   ├── routes/      # Public, user, and admin route configurations
│   │   ├── services/    # Axios client, API modules, and PDF export service
│   │   └── App.jsx      # Root application component
│   └── vercel.json      # Vercel SPA rewrite config for frontend
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- npm
- **Node.js** v18+
- **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)

### 1. Clone the Repository

```bash
git clone https://github.com/vikumfernando/SE3040-Water-Conservation.git
cd SE3040-Water-Conservation
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `backend/.env` file using the variables listed in [Environment Variables](#environment-variables), then start the server:

```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```

The backend runs on `http://localhost:8070` by default (or `PORT` if configured).

### 3. Frontend Setup

In a separate terminal:

```bash
cd frontend
npm install
npm start
```

Create a `frontend/.env` file with your local API base URL and Google Maps key, then start the Vite dev server:

```bash
npm run dev
```

### 4. Create `.env` file:
The frontend dev server runs on `http://localhost:5173` by default.

> inlcude this -> MONGO_URI=mongodb+srv://<username>:<password>@cluster-se3040.10e0mtc.mongodb.net/?appName=Cluster-SE3040
> Replace <username>, <password> with the shared MongoDB credentials.
Other available frontend scripts:

```bash
npm run build    # Build production bundle
npm run preview  # Preview production build locally
npm run lint     # Run ESLint
```

---

## API Endpoint Documentation
## Environment Variables

> Full Postman documentation: https://documenter.getpostman.com/view/46127236/2sBXirk8wN
> **Security Note:** Never commit `.env` files, API keys, database credentials, or tokens to version control. Always replace placeholder values with your own secrets locally or in your hosting dashboard.

### Authentication
### Backend (`backend/.env`)

| Method | Endpoint              | Description           | Auth Required |
| ------ | --------------------  | --------------------- | ------------- |
| POST   | `/api/users/register` | Register a new user   | No            |
| POST   | `/api/users/login`    | Login and receive JWT | No            |
```env
# Server & Database
PORT=8070
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>
JWT_SECRET=<your-strong-jwt-secret>
FRONTEND_URL=http://localhost:5173

**Example Request – Login:**
# Email (SMTP App Password or Gmail OAuth2)
EMAIL_USER=<your-sender-email>
EMAIL_PASS=<your-app-password>
# Optional aliases supported by Email service:
# AUTH_EMAIL=<your-sender-email>
# AUTH_PASS=<your-app-password>
# Optional Gmail OAuth2 configuration:
GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
GOOGLE_CLIENT_SECRET=<your-google-oauth-client-secret>
GOOGLE_REDIRECT_URI=<your-google-oauth-redirect-uri>
GOOGLE_REFRESH_TOKEN=<your-google-oauth-refresh-token>
# Set to "true" to disable outgoing emails in local/test runs
EMAIL_DRY_RUN=false

```json
POST /api/users/login
{
  "email": "user@example.com",
  "password": "password123"
}
# Cloudinary (Profile Photo Uploads)
CLOUDINARY_CLOUD_NAME=<your-cloudinary-cloud-name>
CLOUDINARY_API_KEY=<your-cloudinary-api-key>
CLOUDINARY_API_SECRET=<your-cloudinary-api-secret>

# Weather & Rain-Triggered Reminders (OpenWeather)
OPENWEATHER_API_KEY=<your-openweather-api-key>
WEATHER_API_BASE_URL=https://api.openweathermap.org/data/2.5
WEATHER_UNITS=metric
DEFAULT_RAIN_THRESHOLD=60

# Google Maps Geocoding & AI Suggestions
GOOGLE_MAPS_KEY=<your-google-maps-api-key>
HF_ACCESS_TOKEN=<your-huggingface-access-token>
```

**Example Response:**
### Frontend (`frontend/.env`)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "64abc...", "role": "admin" }
}
```env
VITE_API_BASE_URL=http://localhost:8070/api
VITE_GOOGLE_MAPS_KEY=<your-google-maps-javascript-api-key>
```

---

## Testing
## API Endpoints

### Unit Tests
All API routes are mounted under `/api` in `backend/server.js`. Protected endpoints expect a `Bearer <token>` header issued at login.

```bash
cd backend
npm test
```
| Base Path | Module | Purpose |
| --- | --- | --- |
| `/api/users` | `UserRoute.js` | Registration, email verification, login, password reset/change, profile updates, leaderboard, and admin user CRUD |
| `/api/dashboard` | `DashboardRoutes.js` | Authenticated user dashboard summary (`GET /summary`) |
| `/api/meters` | `WaterMeterRoute.js` | Water meter creation, lookup, update, and deletion |
| `/api/readings` | `MeterReadingRoute.js` | Meter reading CRUD plus daily/weekly/monthly usage summaries |
| `/api/usage` | `UsageLimitRoute.js` | Per-meter daily usage limit creation, updates, and retrieval |
| `/api/rates` | `WaterRateRoute.js` | Tiered water tariff rate management |
| `/api/bills` | `WaterBillRoute.js` | Monthly water bill calculation and retrieval |
| `/api/activity` | `ActivityRoute.js` | Water activity catalog CRUD (admin/reference activities) |
| `/api/user-activity` | `UserActivityRoute.js` | User activity logging and eco-suggestion tracking |
| `/api/user-quality` | `WaterLogRoute.js` | Household water quality logs (`all/:userId`, `latest/:userId`, `/:id`) |
| `/api/reminders` | `ReminderRoutes.js` | Conservation reminder CRUD and current weather snapshot |
| `/api/notifications` | `NotificationRoutes.js` | User notifications, unread counts, mark-as-read, and deletion |

Tests individual functions and controllers in isolation using **Jest**.
### Example Auth Request

```http
POST /api/users/login
Content-Type: application/json

## Deployment [Detailed report is inlcuded]
{
  "email": "user@example.com",
  "password": "your-password"
}
```

### Backend Deployment – [Vercel]
---

1. Push code to GitHub.
2. Connect the repository to [Vercel].
3. Set environment variables in the platform dashboard (see below).
4. Deploy. The backend will be live at the URL below.
## Testing

**Live Backend URL:** `https://se-3040-water-conservation.vercel.app/`
The backend includes Jest controller test suites under `backend/tests/` (using `mongodb-memory-server`, `supertest`, and `node-mocks-http`):

---
```bash
cd backend

### Frontend Deployment – [Vercel]
# Watch mode (configured default)
npm test

1. Push frontend code to GitHub.
2. Connect the repository to [Vercel].
3. Set `VITE_API_BASE_URL` to the live backend URL.
4. Deploy.
# Single run without watch mode
npx jest --watchAll=false
```

**Live Frontend URL:** `https://fluviro.vercel.app/`

---

## Environment Variables
## Deployment

> Never commit actual secret values. Use `.env` to document keys.
Both `backend/` and `frontend/` include `vercel.json` configurations for deploying to **Vercel**:

1. **Backend (`backend/`)**
   - Connect the repository with the root directory set to `backend`.
   - Configure all backend environment variables in the Vercel dashboard.
   - Note: In Vercel's serverless runtime (`VERCEL` env variable set), the built-in `node-cron` reminder scheduler in `backend/server.js` is disabled; use an external cron/worker if scheduled reminder checks are required in production.
2. **Frontend (`frontend/`)**
   - Connect the repository with the root directory set to `frontend`.
   - Set `VITE_API_BASE_URL` to your deployed backend `/api` URL and `VITE_GOOGLE_MAPS_KEY` to your Maps key.
   - SPA client-side routes are handled by `frontend/vercel.json`.

## Contribution
---

1. Create a feature branch for new features following the naming conventions
    > `feature/<FeatureName>`
## Contributing

2. Do not push directly to main branch. Always push to your feature branch
1. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/<FeatureName>
   ```
2. Follow the existing MVC structure (`models/`, `controllers/`, `routes/`, `services/`, `utils/`).
3. Never commit `.env` files, credentials, or personal tokens.
4. Open a pull request against `main` for review.

3. To merge into the main branch, open a pull request.
---

## License

## Others
1. Do not push the .env file.

2. Go through the sample model, controller and route files and follow the structure and naming conventions 
This project is licensed under the **ISC** License.

# Project Name – SE3040 Application Frameworks

---

## Table of Contents

- [Project Overview](#project-overview)
- [Setup Instructions](#setup-instructions)
- [API Endpoint Documentation](#api-endpoint-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Environment Variables](#environment-variables)

---

## Project Overview

> This web application helps users to monitor water usage, set consumption limits, and calculate water costs. The system includes a water quality management module that evaluates user activities and provides a pollution impact score. It also features a reminder system powered by real-time weather data to help users manage usage efficiently, along with secure user management using JWT-based session handling.

---

## Setup Instructions

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/vikumfernando/SE3040-Water-Conservation.git
cd SE3040-Water-Conservation
```

### 2. Backend Setup

```bash
cd backend
npm install
npm run dev

```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm start

```

### 4. Create `.env` file:

> inlcude this -> MONGO_URI=mongodb+srv://<username>:<password>@cluster-se3040.10e0mtc.mongodb.net/?appName=Cluster-SE3040
> Replace <username>, <password> with the shared MongoDB credentials.

---

## API Endpoint Documentation

> Full Postman documentation: https://documenter.getpostman.com/view/46127236/2sBXirk8wN

### Authentication

| Method | Endpoint              | Description           | Auth Required |
| ------ | --------------------  | --------------------- | ------------- |
| POST   | `/api/users/register` | Register a new user   | No            |
| POST   | `/api/users/login`    | Login and receive JWT | No            |

**Example Request – Login:**

```json
POST /api/users/login
{
  "email": "user@example.com",
  "password": "password123"
}

```

**Example Response:**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "64abc...", "role": "admin" }
}
```

---

## Testing

### Unit Tests

```bash
cd backend
npm test
```

Tests individual functions and controllers in isolation using **Jest**.


## Deployment [Detailed report is inlcuded]

### Backend Deployment – [Vercel]

1. Push code to GitHub.
2. Connect the repository to [Vercel].
3. Set environment variables in the platform dashboard (see below).
4. Deploy. The backend will be live at the URL below.

**Live Backend URL:** `https://se-3040-water-conservation.vercel.app/`

---

### Frontend Deployment – [Vercel]

1. Push frontend code to GitHub.
2. Connect the repository to [Vercel].
3. Set `VITE_API_BASE_URL` to the live backend URL.
4. Deploy.

**Live Frontend URL:** `https://fluviro.vercel.app/`

---

## Environment Variables

> Never commit actual secret values. Use `.env` to document keys.


## Contribution

1. Create a feature branch for new features following the naming conventions
    > `feature/<FeatureName>`

2. Do not push directly to main branch. Always push to your feature branch

3. To merge into the main branch, open a pull request.


## Others
1. Do not push the .env file.

2. Go through the sample model, controller and route files and follow the structure and naming conventions 
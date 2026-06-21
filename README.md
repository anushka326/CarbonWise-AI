# CarbonWise AI – Carbon Footprint Awareness Platform

**Track. Reduce. Sustain.**

CarbonWise AI is a modern, professional, eco-friendly sustainability platform that helps users calculate their carbon footprint, monitor emissions through analytics dashboards, receive AI-generated sustainability recommendations, and participate in carbon reduction challenges.

---

## Sustainability Impact Statement
CarbonWise AI not only measures emissions but actively helps users reduce them through personalized AI recommendations, behavioral nudges, and gamified sustainability challenges.

---

## System Architecture

```mermaid
graph TD
    User([User Browser]) <--> |React SPA| Frontend[Frontend React + Tailwind + Vite]
    Frontend <--> |REST API with JWT| Backend[Backend Express Server]
    Backend <--> |Mongoose| Database[(MongoDB Atlas)]
    Backend <--> |REST JSON API| Gemini[Gemini API AI Coach]
```

## Workflow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant FE as Frontend (React)
    participant BE as Backend (Express)
    participant DB as MongoDB
    participant AI as Gemini API

    User->>FE: Fill out Carbon Calculator
    FE->>BE: POST /api/carbon/log (raw inputs)
    Note over BE: Calculate emissions & check badge milestones
    BE->>DB: Save Carbon Log & award badges
    DB-->>BE: Saved Log Data
    BE-->>FE: Return emissions, score status & offsets
    FE-->>User: Display metric cards & offset options
    
    User->>FE: Request AI Suggestions
    FE->>BE: POST /api/ai/coach (date context)
    BE->>DB: Fetch today's log & history (last 7 days)
    DB-->>BE: Log History
    BE->>AI: Send prompt with history & goal limit
    AI-->>BE: Return structured JSON suggestions
    BE-->>FE: Return AI Coach Recommendations
    FE-->>User: Render AI Assistant bubble & projections
```

## Database ER Diagram

```mermaid
erDiagram
    USERS {
        ObjectId _id PK
        string name
        string email
        string password
        number points
        number streakCount
        string lastChallengeCompletedDate
        number carbonGoal
        Array badges
        Array completedChallenges
    }
    CARBON_LOGS {
        ObjectId _id PK
        ObjectId userId FK
        string date
        number carKm
        number busKm
        number bikeKm
        number electricityKwh
        number acHours
        number waterLiters
        string foodType
        number transportEmission
        number electricityEmission
        number waterEmission
        number foodEmission
        number totalEmission
    }
    CHALLENGES {
        ObjectId _id PK
        string title
        number points
        string category
    }

    USERS ||--o{ CARBON_LOGS : logs
    USERS ||--o{ CHALLENGES : completes
```

---

## API Documentation

All routes require a bearer token in the `Authorization` header when protected:
`Authorization: Bearer <token>`

### 1. Authentication Routes
- **`POST /api/auth/register`** (Public)
  - Registers a new user.
  - Body: `{ "name": "Eco Advocate", "email": "eco@carbonwise.ai", "password": "password123" }`
- **`POST /api/auth/login`** (Public)
  - Logs in an existing user and returns JWT.
  - Body: `{ "email": "eco@carbonwise.ai", "password": "password123" }`
- **`GET /api/auth/profile`** (Protected)
  - Returns current user details, accumulated points, streaks, and badges.
- **`PUT /api/auth/goal`** (Protected)
  - Updates the user's daily emission target goal in kg CO₂.
  - Body: `{ "carbonGoal": 6.5 }`

### 2. Carbon Footprint Routes
- **`POST /api/carbon/log`** (Protected)
  - Saves or updates a daily carbon entry.
  - Body:
    ```json
    {
      "date": "2026-06-20",
      "carKm": 12,
      "busKm": 5,
      "bikeKm": 2,
      "electricityKwh": 4.5,
      "acHours": 2,
      "waterLiters": 120,
      "foodType": "Vegetarian"
    }
    ```
- **`GET /api/carbon/log/:date`** (Protected)
  - Returns the carbon log, score classification, and offset recommendations for a specific date (YYYY-MM-DD).
- **`GET /api/carbon/analytics`** (Protected)
  - Returns Line chart trends (last 30 logs), Weekly averages, Category splits, and core KPIs (Best Day, average, trend percentages).

### 3. Challenges Routes
- **`GET /api/challenge/list/:date`** (Protected)
  - Returns all global challenges, marked with `completed: true/false` for the target date.
- **`POST /api/challenge/complete`** (Protected)
  - Logs completion of a challenge, increments user streak, awards points, and evaluates badge eligibility.
  - Body: `{ "challengeId": "<challenge-id>", "date": "2026-06-20" }`

### 4. AI Coach Route
- **`POST /api/ai/coach`** (Protected)
  - Queries Gemini AI with the user's recent logs and daily goal. Returns structured feedback:
    ```json
    {
      "keyObservation": "Text observation...",
      "mainEmissionSource": "Electricity & AC",
      "recommendedActions": ["Suggestion 1", "Suggestion 2", "Suggestion 3"],
      "estimatedMonthlySavings": "Approx. 15 kg CO2",
      "weeklySummary": "Weekly summary text...",
      "futureProjection": "Projected footprint if habits continue...",
      "suggestedGoal": 4.5
    }
    ```

---

## Local Setup Instructions

### Prerequisites
- Node.js installed (v16+)
- MongoDB running locally (`mongodb://127.0.0.1:27017/carbonwise`) OR MongoDB Atlas Connection URI

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your `.env` file (copy from `.env.example` if needed):
   ```bash
   cp .env.example .env
   ```
   Provide your connection string in `MONGO_URI` and your `GEMINI_API_KEY`.
4. Seed the database (pre-populates challenges and logs for the demo user):
   ```bash
   npm run seed
   ```
5. Start the server:
   ```bash
   npm run dev
   ```
   *The server runs by default on port 5000: `http://localhost:5000`*

### 2. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The client dev server runs by default on: `http://localhost:5173`*

---

## Testing Verification
Run the automated formula and calculation tests to verify execution math:
```bash
cd backend
node tests/verify.js
```

---

## Deployment Guide

### Database (MongoDB Atlas)
1. Set up a free cluster on MongoDB Atlas.
2. In database access, create a user and whitelist `0.0.0.0/32` (or your cloud hosting IPs).
3. Copy the cluster connection URI and paste it as the `MONGO_URI` variable.

### Backend (Render)
1. Create a Web Service on Render linked to your repository.
2. Set Environment Variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
   - `PORT=10000`
   - `NODE_ENV=production`
3. Root Directory: `backend`
4. Build Command: `npm install`
5. Start Command: `node server.js`

### Frontend (Vercel)
1. Deploy new project on Vercel linked to your repository.
2. Set Environment Variables:
   - `VITE_API_URL` (pointing to your hosted backend URI, e.g. `https://carbonwise-api.onrender.com/api`)
3. Root Directory: `frontend`
4. Build Command: `npm run build`
5. Output Directory: `dist`

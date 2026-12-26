# CarbonWise AI – Carbon Footprint Awareness Platform

**Track. Reduce. Sustain.**

CarbonWise AI is a modern, premium, eco-friendly sustainability platform that helps users calculate their carbon footprint, monitor emissions through analytics dashboards, receive AI-generated sustainability recommendations, and participate in carbon reduction challenges.

---

## 📋 Problem Statement
Climate change requires urgent action to reduce greenhouse gas emissions. However, individual consumers face several barriers when trying to adopt sustainable lifestyles:
1. **Lack of Visibility**: Most people do not know where their biggest emission sources lie or how their daily habits (driving, eating, power usage) affect the environment.
2. **Abstract Metrics**: Measuring footprint in "kg CO₂" feels abstract and non-intuitive, making it difficult to understand real-world impact.
3. **No Actionable Guidance**: Users are overwhelmed by generic eco-advice and lack personalized, realistic goals suited to their actual living constraints.
4. **Lack of Trust**: Black-box calculations reduce user trust. Users want to see the exact formula and math behind their carbon score.

### 💡 The Solution
CarbonWise AI bridges this gap with a data-driven, gamified, and fully transparent personal sustainability hub:
- **Carbon Footprint Calculator**: Users log daily habits and see an instant carbon audit, complete with a **Transparent Math Breakdown** showing the exact equations.
- **Sustainability Dashboard**: Visualizes category distributions, daily trends, weekly averages, and data-driven monthly trajectories (e.g. *Improving (+12%)*).
- **AI Coach Insights**: Gemini AI or a smart fallback engine analyzes rolling averages to generate **What-If Analysis** scenarios and personalized weekly goals based on the user's highest contributor.
- **Behavioral Gamification**: A daily checklist with difficulty badges, custom description drawers, progress rate tracking, and claim verification rewards users with points and badges.

---

## 🛠️ Tech Stack Specifications

### Frontend
- **Framework**: React 18, Vite (Fast build tool)
- **Styling**: Vanilla CSS with custom Tailwind utilities, Glassmorphism elements, CSS gradients, and responsive grid layouts.
- **Charts**: Recharts (Interactive SVG graphs)
- **Icons**: Lucide React
- **Animations**: Framer Motion (Smooth page entries and layout transitions)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (with Mongoose ODM)
- **AI Integration**: Google Gemini AI API (`@google/generative-ai`)
- **Authentication**: JSON Web Token (JWT) & bcryptjs password hashing

---

## ⚙️ Core System Architecture

```mermaid
graph TD
    User([User Browser]) <--> |React SPA| Frontend[Frontend React + Tailwind + Vite]
    Frontend <--> |REST API with JWT| Backend[Backend Express Server]
    Backend <--> |Mongoose| Database[(MongoDB Atlas)]
    Backend <--> |REST JSON API| Gemini[Gemini API AI Coach]
```

## 🔄 Workflow Diagram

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

## 🗄️ Database ER Diagram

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

## 🌟 Advanced Features Detail

### 1. Real-World Sustainability Impact
Emissions saved by claiming challenges are translated into tangible ecological metrics:
- 🌳 **Trees Equivalent**: Total savings divided by `22.0 kg CO₂` (the average annual carbon absorption of a mature tree).
- 🚗 **Vehicle Kilometers Avoided**: Total savings divided by `0.21 kg CO₂ / km` (the average emissions of a passenger car).
- 💡 **Electricity Saved**: Total savings divided by `0.82 kg CO₂ / kWh` (average grid intensity factor).

### 2. AI Coach What-If Analysis
- Predicts specific outcomes based on the user's highest emission source.
- Uses strict prompt instructions forbidding AC suggestions for users with 0 AC hours, or driving suggestions for users with 0 driving kms.
- Generates dynamic scenarios (e.g. *"If you reduce AC usage by 2 hours/day, you could save 3.0 kg CO₂/day"*).

### 3. Transparent Math Calculator
- Shows the user the exact equation and emission factors used to compute their footprint.
- Displays dynamic multiplier terms (e.g., `Car km * 0.21` and `Electricity kWh * 0.82`) as soon as the daily log is saved, boosting auditability.

### 4. Smart Challenge Prioritization
- Evaluates the user's average category usage.
- Irrelevant challenges (like car commuting for users who walk or cycle) are deprioritized and sorted to the bottom of the list rather than being completely removed.

---

## 🗺️ UI Page Layout Design

### 📊 Dashboard Page
- **KPI Row**: 8 glassmorphic cards displaying:
  1. Today's Footprint with status dot (Green, Yellow, Red)
  2. Weekly Average (7-day rolling)
  3. Sustainability Score & Streak
  4. Eco Categories (Highest contributor and biggest improvement)
  5. Monthly Carbon Trend (with percentage change, e.g., *Improving (+12%)*)
  6. Goal Achievement Rate (with linear progress indicator)
  7. Real-world Equivalents Grid (Trees, Kms, kWh)
  8. Accumulated Eco Score Points
- **Charts Section**: Line graphs for daily footprint trends and pie charts showing category distributions.

### 🧮 Calculator Page
- **Left Column**: Form inputs for transport, electricity, water, and food habits.
- **Right Column**: Displays daily total footprint, categories metric breakdown, dynamic math equations card, and rolled-up offset suggestions.

### 🏆 Challenges Page
- **Checklist Progress Header**: Daily progress bar indicating completions (e.g., *3/5 Completed - 60%*).
- **Challenge Checklist**: Detailed cards displaying points, difficulty label, why-this-challenge descriptions, estimated CO₂ reduction badge, and verification rules.
- **Gamification Sidebar**: Flame streak counters and earned badges drawer.

### 💬 AI Coach Page
- **Coach Assistant Bubble**: Scrollable dialogue bubble highlighting primary contributors, recommended action plans, and daily habits.
- **Sidebar Analytics**: Circular sustainability score gauge, letter-grade report card, and What-If scenario cards.

### 👤 Profile Settings Page
- **User Stats Row**: Grid of 8 stats cards showing lifetime environmental achievements.
- **Lifetime Impact Card**: Premium card summarizing total carbon saved, trees equivalent, avoided driving, and electricity saved.
- **Credentials & Goal form**: Direct fields to edit daily carbon limit goals.

---

## 🔌 API Documentation

All routes require a bearer token in the `Authorization` header when protected:
`Authorization: Bearer <token>`

### 1. Authentication Routes
- **`POST /api/auth/register`** (Public)
  - Body: `{ "name": "Eco Advocate", "email": "eco@carbonwise.ai", "password": "password123" }`
- **`POST /api/auth/login`** (Public)
  - Body: `{ "email": "eco@carbonwise.ai", "password": "password123" }`
- **`GET /api/auth/profile`** (Protected)
  - Returns current user details, accumulated points, streaks, badges, and sustainability stats.
- **`PUT /api/auth/goal`** (Protected)
  - Updates user's daily emission target goal in kg CO₂.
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
  - Returns line chart trends (last 30 logs), weekly averages, category splits, and core KPIs.

### 3. Challenges Routes
- **`GET /api/challenge/list/:date`** (Protected)
  - Returns all global challenges, marked with `completed: true/false` for the target date.
- **`POST /api/challenge/complete`** (Protected)
  - Logs completion of a challenge, increments user streak, awards points, and evaluates badge eligibility.
  - Body: `{ "challengeId": "<challenge-id>", "date": "2026-06-20" }`

### 4. AI Coach Route
- **`POST /api/ai/coach`** (Protected)
  - Queries Gemini AI with the user's recent logs and daily goal. Returns structured feedback.

---

## 🚀 Local Setup Instructions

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

## 🧪 Testing Verification
Run the automated formula and calculation tests to verify execution math:
```bash
cd backend
node tests/verify.js
```

---

## 🔮 Future Scope & Extensions
1. **Utility Bill OCR Integration**: Allow users to upload photos of power or water bills and extract usage metrics automatically.
2. **IoT Smart Meter Integration**: Connect directly with home smart meters for real-time household electricity logging.
3. **Global Team challenges**: Create custom community groups and participate in team-based carbon reduction tournaments.
4. **Verified Offset Marketplace**: Integrate with verified offset registries to let users buy carbon credits using earned eco points.

---

## Project attribution

[![Maintainer](https://img.shields.io/badge/Maintainer-Anushka%20Pise-blue)](https://github.com/anushka326)

Canonical repository: [anushka326/CarbonWise-AI](https://github.com/anushka326/CarbonWise-AI). See [copyright and attribution](COPYRIGHT.md) for ownership scope and contributor credits.

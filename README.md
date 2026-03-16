# 🎌 AniMetrics — Anime Recommendation Dashboard

> A full-stack web dashboard for visualizing anime recommendations
> using Content-Based Filtering and Distance Metrics (KNN Algorithm)

Based on the research paper:
**"Anime Recommendations: Beyond Euclidean — Leveraging Distance Metrics for Better Suggestions"**

---

## 🖥️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | HTML5, CSS3, Vanilla JavaScript   |
| Backend    | Node.js, Express.js               |
| Database   | MongoDB (Mongoose ODM)            |
| Auth       | JWT + bcrypt                      |
| Charts     | Chart.js                          |

---

## 📁 Project Structure
```
anime-dashboard/
├── backend/
│   ├── server.js        ← Express + MongoDB API
│   ├── package.json     ← Dependencies
│   ├── .env             ← Environment variables
│   └── .gitignore       ← Git ignore rules
└── frontend/
    ├── login.html       ← Login & Register page
    └── dashboard.html   ← Main dashboard
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v18+
- MongoDB v6+
- npm v9+

### Step 1 — Clone the repository
```bash
git clone https://github.com/yourusername/anime-dashboard.git
cd anime-dashboard
```

### Step 2 — Install dependencies
```bash
cd backend
npm install
```

### Step 3 — Setup environment variables
Create a `.env` file inside `backend/` folder:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/animedash
JWT_SECRET=anime_secret_key_2024
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Step 4 — Create MongoDB data folder
```bash
mkdir C:\data\db
```

### Step 5 — Start MongoDB (Terminal 1)
```bash
mongod --dbpath C:\data\db
```

### Step 6 — Start Backend (Terminal 2)
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on http://localhost:5000
```

### Step 7 — Open Frontend
Open `frontend/login.html` in your browser

---

## 🚀 First Time Usage

1. Open `login.html` → Click **Register** tab
2. Enter username, email, password → Click **Create Account**
3. Login with your credentials
4. Click **⚡ Seed Database** on the dashboard
5. Explore all 4 sections!

---

## 🔌 API Endpoints

| Method | Endpoint                 | Auth | Description              |
|--------|--------------------------|------|--------------------------|
| POST   | /api/auth/register       | ❌   | Register new user        |
| POST   | /api/auth/login          | ❌   | Login, returns JWT token |
| GET    | /api/anime               | ✅   | Get all anime            |
| GET    | /api/anime/stats         | ✅   | Get genre/rating stats   |
| GET    | /api/recommendations     | ✅   | Get recommendations      |
| GET    | /api/metrics             | ✅   | Get distance metric data |
| POST   | /api/seed                | ✅   | Seed sample data         |

---

## 📊 Dashboard Sections

| Section           | Description                                        |
|-------------------|----------------------------------------------------|
| 📊 Overview       | Stat cards + Bar, Doughnut & Grouped charts        |
| 🎯 Recommendations| Top 10 anime by Naruto / Attack on Titan input     |
| 📐 Distance Metrics| Radar chart + comparison table for all 5 metrics  |
| 🎌 Anime Library  | Card grid of all anime in MongoDB                  |

---

## 📐 Distance Metrics Compared

| Metric      | Naruto (Avg) | Attack on Titan (Avg) |
|-------------|--------------|------------------------|
| Correlation | 0.99116 🏆   | 0.99178 🏆             |
| Minkowski   | 0.20559      | 0.19256                |
| Euclidean   | 0.19460      | 0.24150                |
| Chebyshev   | 0.16990      | 0.22623                |
| Manhattan   | 0.04251      | 0.04934                |

> ✅ **Correlation** distance metric outperforms all others

---

## 👥 Authors

- Sandhya B R
- Ankur Tiwary
- Apurv Tiwari
- Manash Anand

*Department of CSE, Nitte Meenakshi Institute of Technology (NMIT)*
## 📁 Final Structure with all files:
```
anime-dashboard/
├── README.md              ← root level
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env
│   └── .gitignore
└── frontend/
    ├── login.html
    └── dashboard.html
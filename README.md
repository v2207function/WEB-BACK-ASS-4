# Assignment 4 — Analytical Platform (Node.js + MongoDB)

This project builds an analytical platform that:
- Stores time-series measurements in MongoDB
- Provides REST APIs to filter by date range and compute metrics
- Visualizes data using Chart.js in a simple HTML frontend

## Tech
- Node.js, Express
- MongoDB, Mongoose
- Chart.js (CDN)

---

## 1) Setup (Local)

### Install dependencies
```bash
npm install
```

### Configure environment variables
Create a `.env` file (see `.env.example`):
```env
MONGO_URI=mongodb://127.0.0.1:27017/analytics_platform
PORT=3000
CORS_ORIGIN=*
```

### Start MongoDB
Make sure MongoDB is running locally.

### Seed example data (optional)
```bash
npm run seed
```

### Run the server
```bash
npm start
```
Open:
- Frontend: http://localhost:3000
- Health check: http://localhost:3000/health


## 2) API Endpoints

### Fetch time-series data (filtered by date range)
`GET /api/measurements?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`

Example:
```bash
curl"http://localhost:3000/api/measurements?field=field1&start_date=2025-01-01&end_date=2025-01-07"
```

### Fetch metrics (avg, min, max, stdDev)
`GET /api/measurements/metrics?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`

Example:
```bash
curl"http://localhost:3000/api/measurements/metrics?field=field2&start_date=2025-01-01&end_date=2025-01-31"
```

## 3) Deployment (Render)

1. Push to GitHub (public repo). Keep `.env` local only.
2. On Render → Create **New Web Service** → connect your repo.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variable `MONGO_URI` in Render dashboard.


## 4) Notes

- The backend validates field names and date formats.
- If no data exists in the selected range, the API returns a friendly message.
- Std. deviation is **population** standard deviation by default.


# Assignment 4 Report — Analytical Platform (Node.js + MongoDB)

**Student:** __________________________  
**Instructor:** ________________________  
**Date:** _____________________________  

## 1. Objective
The goal of this project is to build an analytical platform that retrieves time-series data from MongoDB and visualizes it using graphs. Users can filter data by date range, select a field to analyze, and view statistical metrics (average, minimum, maximum, and standard deviation).


## 2. Database Design (MongoDB Schema)
A `measurements` collection is used to store time-series data.  
Each document contains:
- `timestamp` (Date) — when the measurement was recorded  
- `field1` (Number)  
- `field2` (Number)  
- `field3` (Number)  

**Why this schema?**
- Simple and scalable for time-series data
- Indexed `timestamp` enables fast filtering by date range
- Numeric fields support statistical aggregation


## 3. Backend Implementation (Node.js + Express + Mongoose)

### 3.1 MongoDB Connection
The server uses Mongoose to connect to MongoDB through the `MONGO_URI` environment variable.

### 3.2 REST API Endpoints

#### A) Fetch filtered time-series data
`GET /api/measurements?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`

Returns an array of timestamp + selected field values sorted by time.

#### B) Fetch metrics
`GET /api/measurements/metrics?field=field1&start_date=YYYY-MM-DD&end_date=YYYY-MM-DD`

Returns:
- average (avg)
- minimum (min)
- maximum (max)
- standard deviation (stdDev)

### 3.3 Validation & Error Handling
- Rejects invalid field names
- Validates date format (YYYY-MM-DD)
- Returns clear messages when no data exists in a selected date range
- Prevents server crashes by handling exceptions


## 4. Frontend (HTML + JavaScript + Chart.js)

### Features
- Field selector (field1/field2/field3)
- Date range input (start/end)
- “Load & Analyze” button
- Line chart visualization (Chart.js)
- Metrics display cards (avg, min, max, std dev)

## 5. Testing

### How I tested the platform
1. Seeded database with sample data (`npm run seed`)
2. Opened the frontend page and requested data for different ranges
3. Verified metrics match the displayed chart trends
4. Tested error cases:
   - invalid dates
   - invalid field names
   - date ranges with no data


## 6. Deployment
The project can be deployed to Render:
- Build command: `npm install`
- Start command: `npm start`
- Environment variable: `MONGO_URI`



## 7. Screenshots (Place here)
**Screenshot 1:** MongoDB collection / sample document  
**Screenshot 2:** Frontend UI with a chart displayed  
**Screenshot 3:** Metrics shown for a selected date range  
**Screenshot 4:** Example API response in browser/Postman  


## 8. Conclusion
This platform successfully provides filtered time-series visualization and statistical metrics. It follows good practices such as input validation, clear error handling, and separation between backend APIs and frontend visualization.


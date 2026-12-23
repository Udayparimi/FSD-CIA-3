# Student Project Tracker

Manage project proposals, status changes and submission deadlines with React, Express and MongoDB.

## Folders

```
project-tracker/
├── backend/
│   ├── server.js       <- all backend code (Express + MongoDB)
│   └── package.json
└── frontend/
    ├── index.html
    ├── src/
    │   ├── index.jsx    <- starts the React app
    │   ├── App.jsx      <- form + project list (all UI code)
    │   └── App.css
    └── package.json
```

## How to run

### 1. Start MongoDB
Make sure MongoDB is installed and running on your computer (`mongod`).

### 2. Run the backend
```
cd backend
npm ci
node server.js
```
Starts the server at http://localhost:5000

### 3. Run the frontend
Open a new terminal:
```
cd frontend
npm ci
npm start
```
Open the app at http://localhost:3000

## What it does

- Fill the form and click "Add Project" to save a new project
- All projects show up in the table below
- Change the dropdown in the Status column to update a project's status
- Click "Delete" to remove a project

## Local development boundary

This is a single-user demo. Use synthetic data. The API binds to 127.0.0.1, limits request sizes, rejects unrecognized origins and disables response caching. Use a local development server on port 3000, 4173, 5173, 5500, 8000 or 8080. Use the included frontend dev server.

Do not expose this API through a public tunnel. An origin check does not authenticate users. Keep credentials in an untracked environment file.

## Interface notes

Choose a stage to filter the schedule, which sorts submissions by date. Status text accompanies the color markers. The CSS and status markers are original.

## Private operator mode

This project is for one trusted operator. Local development is loopback-only and uses demo data. Never expose development servers to the network.

For a private installation use Node 24 and set NODE_ENV=production, SITE_ORIGIN (exact HTTPS origin without a trailing slash), MONGO_URI (dedicated storage) and OPERATOR_KEY (at least 32 random URL-safe characters) at runtime on the backend. Keep secrets out of client builds, source control, logs and screenshots.

Require authentication at an HTTPS reverse proxy on the same host for every page and API. Replace any incoming X-Operator-Key with the server-side key after authenticating, send Host 127.0.0.1 to Express and preserve Origin. Disable caching and keep the backend on loopback. Serve frontend/dist and forward /projects to Express. Use Node 24 with npm ci and npm run build in frontend. Verify denied and authorized access before loading records.

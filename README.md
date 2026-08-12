# Project Tracker (Simple MERN App)

A very simple MERN app to track student projects.

## Folders

```
project-tracker/
├── backend/
│   ├── server.js       <- all backend code (Express + MongoDB)
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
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
npm install
node server.js
```
Starts the server at http://localhost:5000

### 3. Run the frontend
Open a new terminal:
```
cd frontend
npm install
npm start
```
Opens the app at http://localhost:3000

## What it does

- Fill the form and click "Add Project" to save a new project
- All projects show up in the table below
- Change the dropdown in the Status column to update a project's status
- Click "Delete" to remove a project

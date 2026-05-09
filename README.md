# Multi-Tenant Feature Flag Management System

This is a complete SaaS-like feature flag management system built for the Byepo Technologies assignment.

## 📁 Project Structure
- `backend/`: Node.js/Express server with SQLite database.
- `super-admin-web/`: Frontend for Software Host to manage organizations.
- `admin-web/`: Frontend for Organization Admins to manage feature flags.
- `user-web/`: Frontend for End Users to check feature status.
- `shared.css`: Shared premium design system.

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v16+)
- npm

### 2. Setup Backend
```bash
cd backend
npm install
node server.js
```
The server runs on [http://localhost:5000](http://localhost:5000).

### 3. Usage
1. Open `super-admin-web/index.html` in your browser.
2. Login with `admin` / `admin123`.
3. Create an organization (e.g., "Google").
4. Open `admin-web/index.html`.
5. Click **Signup**, select "Google", and create an admin account.
6. Login and create a feature flag (e.g., `new_header`).
7. Open `user-web/index.html`.
8. Select "Google", enter `new_header`, and check the status.

## 🛠 Tech Stack
- **Backend**: Express, JWT, Bcrypt, better-sqlite3.
- **Frontend**: Vanilla HTML/JS/CSS (Premium design with Glassmorphism).
- **Database**: SQLite (Local persistence).

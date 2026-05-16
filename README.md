# Portfolio Website - Haroon

A modern, full-stack portfolio website showcasing professional work, skills, and projects. Built with vanilla HTML/CSS/JS on the frontend and Node.js/Express on the backend.

---

## Project Overview

**Developer:** Haroon  
**Role:** Software Engineering Student & Web Developer  
**Organization:** DevSphere (Internship)  
**University:** Punjab Tianjin University of Technology (PTUT)  
**Semester:** 4th  

---

## Features

### Frontend
- **Responsive Design** - Mobile-first approach with breakpoints for tablet and desktop
- **Theme Toggle** - Switch between Dark ("Bold Creative") and Light ("Classic") modes
- **Dynamic Content Loading** - Projects fetched from backend API and rendered via DOM manipulation
- **Skills Filter** - Filter skills by category (Frontend, Backend, Design, Tools)
- **Scroll Animations** - Intersection Observer-based reveal animations
- **Mobile Navigation** - Hamburger menu with smooth transitions
- **Contact Form** - Client-side validation with server-side submission

### Backend
- **RESTful API** - Clean JSON endpoints for skills, projects, and users
- **User Management** - CRUD operations for user registration
- **Data Persistence** - JSON file-based database
- **CORS Enabled** - Secure cross-origin communication

---

## Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| HTML5 | Page structure |
| CSS3 | Styling, Flexbox, Grid, Glassmorphism |
| JavaScript (ES6+) | DOM manipulation, Fetch API, async/await |
| Google Fonts | Typography (Poppins) |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js | Web server and routing |
| CORS | Cross-origin resource sharing |
| fs module | JSON file read/write |

---

## Project Structure

```
portfolio-website/
├── index.html              # Main portfolio page
├── register.html           # User registration page
├── script.js               # Frontend JavaScript
├── style.css              # Stylesheet
├── form.js                # Registration form logic
├── README.md              # Project documentation
└── portfolio-backend/
    ├── server.js          # Express server
    ├── db.json            # User database
    └── package.json       # Backend dependencies
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Health check |
| GET | `/api/skills` | Get all skills |
| GET | `/api/projects` | Get all projects |
| GET | `/api/users` | Get all users |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users` | Create new user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |
| POST | `/api/contact` | Submit contact form |

---

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation

**1. Clone or download the project**

**2. Setup Backend**
```bash
cd portfolio-backend
npm install
```

**3. Run Backend Server**
```bash
node server.js
# Server runs on http://localhost:5000
```

**4. Run Frontend**
Open `index.html` using:
- VS Code Live Server extension
- Or any local development server on port 5500

---

## How It Works

### Frontend Flow
1. User opens `index.html` in browser
2. `script.js` loads and executes on DOMContentLoaded
3. Theme toggle and mobile menu are initialized
4. Projects are fetched from `http://localhost:5000/api/projects`
5. Projects are dynamically rendered into the DOM
6. Contact form submissions are sent to `POST /api/contact`

### Backend Flow
1. Express server starts on port 5000
2. CORS middleware allows frontend requests
3. Routes handle GET/POST/PUT/DELETE requests
4. User data is persisted in `db.json`

---

## Screenshots

| Section | Description |
|---------|-------------|
| Hero | Name, title, and CTA buttons |
| About | Bio and info cards (Semester, University, etc.) |
| Skills | Filterable skill cards by category |
| Projects | Dynamic cards loaded from API |
| Contact | Form with validation and submission |

---

## License

This project was created as part of the DevSphere Internship program.
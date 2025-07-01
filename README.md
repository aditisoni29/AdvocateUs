# AdvocateUs Fullstack — Unified Role-Based Application

This repository contains the **unified codebase** of AdvocateUs, an AI-powered LegalTech platform. It integrates all user roles—**admin**, **attorney**, **employee**, and **client**—into one maintainable, scalable, and secure full-stack monorepo. The architecture follows **RBFA (Role-Based Fullstack Architecture)**, where each role has dedicated access, views, and routes.

---

## 📋 Description

This project combines the **legal** and **client** sides into a single monorepo to enforce proper role separation and improve development workflow. It supports:

- Centralized backend and frontend code
- Role-based routing and redirection (RBAC)
- Reusable UI and API components
- Modular, scalable, and production-ready structure

---

## 🚀 Workflow

1. **Authentication**: Firebase used for auth. Role assigned during registration or approval.
2. **Role Detection**: Backend sends role in auth token or response.
3. **Role-Based Routing**: On login, user is redirected based on role to:
   - `/admin/dashboard`
   - `/attorney/cases`
   - `/employee/timesheet`
   - `/client/bookings`
4. **RBAC API Protection**: Backend APIs are protected via middleware per role.
5. **UI Rendering**: Each role has its own layout, pages, and shared components.

---

## 🔐 Privacy and Code Use

- ❗ No contributor is allowed to share this codebase with anyone outside the team.
- ❗ Do NOT upload this repository to public platforms.
- ✅ Internal sharing should happen ONLY via GitHub organization or approved access.
- 🛡️ Always check `.env` and `firebase-service-account.json` are excluded via `.gitignore`.

---

## ✅ GitHub Usage Rules

### Branching Strategy

1. For every considerable change:
   - Create a new branch **from master**
   - Do changes
   - Before pushing, **pull from master** to avoid conflicts
   - Merge the new branch into `master`
   - Delete the new branch after successful merge
   - *No branch should exist for more than 2 days*

2. **Branch naming format**:
{feature-name}/{your-pair-name}

❌ Avoid names like `new-branch`, `dev-branch`, etc.  
✅ Example: `auth-routing/rahul`

3. **Communication**:
- Always inform before creating or merging any branch

---

## 🧠 What Interns Will Learn

- How to build scalable, modular frontend with React + Tailwind + Router
- How to set up a secure role-based backend in Node.js + MongoDB
- How to implement route protection and authentication context
- Proper Git workflow, branch naming, and code collaboration
- Writing reusable frontend components and backend services

---

## 🛠️ Tech Stack

- **Frontend**: React, React Router, Tailwind CSS, Context API, Firebase Auth
- **Backend**: Node.js, Express.js, MongoDB, Firebase Admin SDK
- **Scraping (optional)**: Axios, Cheerio, Puppeteer (for dynamic sites)
- **Deployment**: Vercel (Frontend), Render / Railway / EC2 (Backend)
- **Other Tools**: node-cron, dotenv, ESLint, Prettier

---

## 📌 Final Note

This RBFA (Role-Based Fullstack Architecture) will help AdvocateUs scale efficiently across multiple roles with clear access control, better security, and faster development cycles. All interns are expected to **follow best practices**, **document their code**, and **coordinate with the team leads** for all structural or core logic changes.


---
## 📁 Ideal File Structure
📁 advocateus-fullstack
├── 📁 apps
│   ├── 📁 backend                  # Unified backend for all roles
│   │   ├── package.json
│   │   ├── 📁 config
│   │   ├── 📁 controllers
│   │   ├── 📁 middlewares
│   │   ├── 📁 models
│   │   ├── 📁 routes
│   │   ├── 📁 services
│   │   ├── 📁 utils
│   │   ├── 📁 uploads              # Includes clients, templates, etc.
│   │   ├── 📁 public               # PDFs, audio, images
│   │   ├── 📁 jobs                 # Scheduled tasks like reminders
│   │   ├── 📁 scripts              # Seeding scripts like seedElibrary.js
│   │   ├── 📄 app.js
│   │   ├── 📄 index.js
│   │   ├── 📄 firebase-service-account.json
│   │   └── 📄 .env
│
│   ├── 📁 frontend                 # Unified frontend with role-based routing
│   │   ├── package.json
│   │   ├── 📁 public
│   │   ├── 📁 src
│   │   │   ├── 📁 assets
│   │   │   ├── 📁 components
│   │   │   │   ├── shared         # Reusable components
│   │   │   ├── 📁 context         # Global states and auth context
│   │   │   ├── 📁 firebase        # Firebase init and helpers
│   │   │   ├── 📁 hooks
│   │   │   ├── 📁 layouts         # Layouts per role (sidebar, topbar, etc.)
│   │   │   ├── 📁 locales         # i18n stuff
│   │   │   ├── 📁 pages
│   │   │   │   ├── 📁 client
│   │   │   │   ├── 📁 admin
│   │   │   │   ├── 📁 attorney
│   │   │   │   └── 📁 employee
│   │   │   ├── 📁 services        # API functions per module
│   │   │   ├── 📁 styles          # Tailwind/global styles
│   │   │   ├── 📁 utils
│   │   │   ├── 📁 validation
│   │   │   ├── 📄 App.js
│   │   │   ├── 📄 index.js
│   │   │   ├── 📄 router.jsx      # React Router config with role checks
│   │   │   └── 📄 roleRedirect.jsx# Role-based redirect logic
│
├── 📁 shared                      # Optional: shared constants, enums, types
│   ├── 📁 constants
│   └── 📁 types (if using TS)
│
├── 📄 docker-compose.yml         # If you're containerizing
├── 📄 README.md
└── 📄 .gitignore


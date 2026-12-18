# JobPulse

**Full-Stack Role & Skill-Matched Job Board**

JobPulse is a MERN-stack recruitment platform that connects job seekers and employers with LinkedIn-style onboarding, interest-based job recommendations, real-time skill-gap insights, resume uploads, and an employer Accept/Reject hiring pipeline — wrapped in a **Dark Glass & Light Glass** UI.

---

## Features

- **LinkedIn-Style Candidate Onboarding** — Captures Name, Date of Birth, Email, Phone Number, **Interested In** role, and **role-specific Skills** (with a custom **Other** option) during registration or first login, plus Google OAuth Sign-In.
- **Recommended vs. Show All Jobs** — Automatically recommends jobs matching your selected career interest and skills on the **Recommended** tab, or lets you browse every open listing with **Show All Jobs**, filters (Role, Location, Job Type, Level), and pagination.
- **Real-Time Skill-Gap Analysis** — Compares a candidate's profile skills against each job's required skills to show **Matching Skills** and **Skills to Learn**.
- **Resume Upload Dropdown** — Upload a resume via drag-and-drop or file picker (`.pdf`, `.doc`, `.docx`), paste a resume URL, or reuse your saved profile resume when applying.
- **Employer Hiring Pipeline** — Verified employers can post, edit, and soft-close jobs, monitor KPI analytics, and review, **Accept**, or **Reject** applicants in real time.
- **Role-Based Dashboards** — Separate experiences for **Job Seekers**, **Employers**, and **Admins**.
- **Dark Glass & Light Glass Theme** — Frosted glassmorphism UI with instant Dark / Light / System theme switching.

---

## Tech Stack

- **Frontend (`job-board-client/`):** React 19, Vite, React Router DOM, React Query (`@tanstack/react-query`), Axios, Lucide Icons, CSS custom properties (Dark/Light Glass)
- **Backend (`job-board-server/`):** Node.js, Express.js, MongoDB Atlas + Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, Multer (file uploads), `google-auth-library`, Nodemailer

---

## Project Structure

```
JOB_BOARD/
├── job-board-client/          # React + Vite frontend
│   └── src/
│       ├── api/               # Axios API modules
│       ├── components/        # UI, layout, and job components
│       ├── constants/         # Role-to-skills mapping (interests.js)
│       ├── context/           # Auth, Theme, Toast providers
│       ├── hooks/             # React Query hooks
│       ├── pages/             # Landing, Login, Register, jobs/, seeker/, employer/, admin/
│       └── styles/            # Dark/Light Glass theme & global CSS
│
└── job-board-server/          # Express REST API backend
    ├── config/                # MongoDB connection
    ├── middleware/            # Auth, role, verification, Multer upload, rate limiting
    ├── models/                # User, Job, SavedJob, Application schemas
    ├── routes/                # API route definitions
    ├── services/              # Business logic (auth, job, seeker, application, admin)
    └── scripts/               # Database seed scripts (seed-jobs.js)
```

---

## Local Setup & Running

### 1. Backend (`job-board-server`)
```bash
cd job-board-server
npm install
# Copy .env.example to .env and set MONGODB_URI, JWT_SECRET, PORT, CLIENT_URL, GOOGLE_CLIENT_ID
npm run seed:jobs   # Optional: seed 30 sample jobs
npm run dev
```

### 2. Frontend (`job-board-client`)
```bash
cd job-board-client
npm install
# Copy .env.example to .env and set VITE_API_BASE_URL=http://localhost:5000/api
npm run dev
```

Open `http://localhost:5173` in your browser.

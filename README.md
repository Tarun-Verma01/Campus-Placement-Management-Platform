<div align="center">

# PlacementHub
### Campus Placement Management Platform

A full-stack web application that brings student placement activities and administrative workflows into one centralized platform.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express.js-API-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

<!-- Add your deployment URLs after deployment -->
[![Live Demo](https://img.shields.io/badge/Live-Demo-2ea44f?style=for-the-badge)](FRONTEND_DEPLOYMENT_LINK)

**Live Application:** `FRONTEND_DEPLOYMENT_LINK`  
**Backend API:** `BACKEND_DEPLOYMENT_LINK`

</div>

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Solution](#solution)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Repository Structure](#repository-structure)
- [Application Screenshots](#application-screenshots)
- [Placement and Eligibility Logic](#placement-and-eligibility-logic)
- [Authentication and Session Handling](#authentication-and-session-handling)
- [API Overview](#api-overview)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [Testing and Code Quality](#testing-and-code-quality)
- [Security Notes](#security-notes)
- [Project Status](#project-status)
- [Future Improvements](#future-improvements)
- [Contributors](#contributors)

## Overview

PlacementHub is a campus placement management platform with separate experiences for students and placement administrators. It is designed to organize student profiles, job opportunities, eligibility checks, applications, and placement-related administration in one application.

The frontend is built with React and Vite. It communicates with a Node.js and Express backend through a JSON API, while MongoDB provides persistent data storage.

## Problem Statement

Campus recruitment workflows can become fragmented across spreadsheets, forms, emails, and manual status updates. This makes it harder to maintain consistent student information, communicate job requirements, determine eligibility, and track applications.

## Solution

PlacementHub provides a shared platform with role-specific interfaces:

- **Students** can maintain their profile, discover opportunities, review eligibility and skill matching, apply for jobs, and track application progress.
- **Administrators** can review placement activity and manage student records, job opportunities, and applications through an administrative portal.

## Features

### Student Portal

- Student registration and login.
- Protected student routes.
- Student dashboard and placement overview.
- View and manage personal, academic, and skills information.
- Browse and filter job opportunities.
- Check eligibility using branch and minimum CGPA requirements.
- View a skill-match percentage for job requirements.
- Submit applications to eligible opportunities.
- Track submitted applications and their statuses.

### Admin Portal

- Protected administrator area.
- Placement overview dashboard.
- View and manage student records.
- Manage job postings.
- Review and manage applications.
- View placement-related counts and summaries.

> The feature list is based on the current repository README and the supplied React frontend source. Exact backend behavior and endpoint-level permissions still need to be checked against the latest backend source before this documentation is considered final.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend framework | React 19 |
| Frontend build tool | Vite 8 |
| Routing | React Router DOM 7 |
| Frontend language | JavaScript (ES modules) |
| Styling | CSS |
| Backend runtime | Node.js |
| Backend framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT-based API session (as described by the repository) |
| API communication | Fetch API |
| Version control | Git and GitHub |

## System Architecture

The application uses a client-server architecture. The React client sends HTTP requests to the Express API. The backend handles routing and request processing, interacts with MongoDB through Mongoose models, and returns JSON responses.

```mermaid
flowchart TD
    A[Student / Administrator] --> B[React + Vite Frontend]
    B -->|HTTP requests / JSON| C[Node.js + Express API]
    C --> D[API Routes]
    D --> E[Authentication Middleware]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[(MongoDB)]
    H --> G
    G --> F
    F --> C
    C -->|JSON response| B
```

### Main responsibilities

| Component | Responsibility |
|---|---|
| React frontend | Renders pages, handles navigation and user interaction |
| API service | Sends requests, attaches the available bearer token, and handles API errors |
| Express backend | Exposes API endpoints and processes incoming requests |
| Middleware | Handles cross-cutting request checks such as authentication |
| Controllers | Process requests and coordinate application operations |
| Mongoose models | Define and access persisted MongoDB data |
| MongoDB | Stores application records |

## Repository Structure

The repository currently contains the earlier frontend, the backend, and the newer React frontend source. The supplied frontend ZIP corresponds to the `FE/` application.

```text
Campus-Placement-Management-Platform/
├── CE1/
│   └── Frontend/             # Earlier frontend iteration
├── CE2/
│   └── Backend/              # Node.js / Express backend
├── FE/                       # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/       # Shared UI components
│   │   ├── context/          # Authentication context/provider
│   │   ├── hooks/            # Reusable hooks
│   │   ├── layouts/          # Auth and portal layouts
│   │   ├── lib/              # Session, navigation and placement logic
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── public/
│   │   │   └── student/
│   │   ├── services/         # API service layer
│   │   └── styles/           # Application styles
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── Screenshots/              # Application screenshots used in this README
└── README.md
```

## Application Screenshots

The following screenshots show the main public, student, and administrator interfaces of PlacementHub.

### Public Pages

| Landing Page | Login Page |
|---|---|
| ![Landing page](Screenshots/LandingPage.png) | ![Login page](Screenshots/LoginPage.png) |

![Registration page](Screenshots/RegistrationPage.png)

### Student Portal

| Student Dashboard | Available Jobs |
|---|---|
| ![Student dashboard](Screenshots/Student-Dashboard.png) | ![Student jobs](Screenshots/Student-Jobs.png) |

| My Applications | Student Profile |
|---|---|
| ![Student applications](Screenshots/Student-Applications.png) | ![Student profile](Screenshots/Student-Profile.png) |

### Admin Portal

| Admin Dashboard | Student Management |
|---|---|
| ![Admin dashboard](Screenshots/Admin-Dashboard.png) | ![Admin students](Screenshots/Admin-students.png) |

| Job Management | Application Management |
|---|---|
| ![Admin jobs](Screenshots/Admin-Jobs.png) | ![Admin applications](Screenshots/Admin-Applications.png) |

## Placement and Eligibility Logic

The supplied frontend implements placement-related helper functions in `FE/src/lib/placement.js`.

### Branch and CGPA eligibility

A student is considered eligible for a job when:

1. The student's CGPA is a valid number and meets or exceeds the job's `minCGPA`.
2. The student's branch matches at least one branch listed by the job.

Branch values are normalized before comparison. The current frontend normalization maps `EEE` to `EE` and `CE` / `CIVIL` to `Civil`.

### Skill match

The frontend compares the student's skills with the job's required skills. It normalizes skill text, removes duplicate required skills, and calculates the percentage of required skills found in the student's skill list.

```text
Skill Match (%) =
(Matched Required Skills / Total Unique Required Skills) × 100
```

When a job has no required skills, the frontend helper returns 100%.

### Job filtering and sorting

The frontend placement helper supports filtering by search text, location, job status, eligibility, and prior application. It also supports sorting by company, skill-match percentage, recommended order, and deadline.

## Authentication and Session Handling

The supplied React frontend contains an authentication context/provider and session utilities.

- The login flow calls the backend authentication endpoint.
- The frontend stores the returned role, user information, and token through its session utility.
- The API service attaches the token as a bearer token when a session token is available.
- The application checks the current session against the backend through `/auth/me`.
- Student and administrator route groups are protected by role checks in the React router.
- The frontend handles expired or rejected sessions and redirects users to the appropriate sign-in flow.

Backend-side authentication and authorization details must be verified against the backend middleware and route files.

## API Overview

The current repository README identifies these API route prefixes:

| Prefix | Purpose |
|---|---|
| `/api/jobs` | Job-related operations |
| `/api/students` | Student-related operations |
| `/api/applications` | Application-related operations |
| `/api/admin` | Administrative operations |
| `/api/health` | API health check |

The supplied frontend also calls authentication routes including `/auth/login` and `/auth/me` through its configured API base URL.

> A complete endpoint reference (HTTP method, path, request body, response, and access role) will be added after the latest backend route and controller files have been reviewed. Do not treat the prefixes above as a complete endpoint list.

## Getting Started

### Prerequisites

- Node.js and npm.
- MongoDB database access (local MongoDB or MongoDB Atlas).
- Git.
- A code editor such as Visual Studio Code.

### 1. Clone the repository

```bash
git clone https://github.com/Tarun-Verma01/Campus-Placement-Management-Platform.git
cd Campus-Placement-Management-Platform
```

### 2. Configure and start the backend

```bash
cd CE2/Backend
npm install
```

Create the backend `.env` file using the variable names required by the backend's `.env.example` or source configuration. The exact variables and startup script will be documented after backend verification.

Start the backend using the script defined in `CE2/Backend/package.json`.

### 3. Configure and start the frontend

Open a second terminal from the repository root:

```bash
cd FE
npm install
```

Create the frontend environment file:

```bash
cp .env.example .env
```

The supplied `FE/.env.example` sets:

```env
VITE_API_URL=/api
```

Start the Vite development server:

```bash
npm run dev
```

The Vite configuration is intended to proxy `/api` requests to the backend on port `5000` during local development. Keep the backend running while using the frontend.

### 4. Build the frontend

```bash
cd FE
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Environment Configuration

### Frontend

The supplied frontend includes `FE/.env.example`:

| Variable | Purpose | Local example |
|---|---|---|
| `VITE_API_URL` | API base URL used by the frontend | `/api` |

For a separately hosted backend, set `VITE_API_URL` to the deployed API base URL ending in `/api`.

Never put database credentials, private API keys, or server secrets in frontend environment variables prefixed with `VITE_`. Vite exposes these values to client-side code.

### Backend

Backend environment variables are pending verification from the latest backend source. Add the exact variable names and descriptions here after reviewing the backend configuration. Never commit real `.env` credentials.

## Testing and Code Quality

The supplied frontend includes tests for:

- API service behavior.
- Session handling.
- Navigation behavior.
- Placement eligibility, skill matching, and related helpers.

Available frontend scripts:

```bash
cd FE
npm run lint
npm run build
```

The project also contains test files using the `.test.js` naming convention. The test runner and exact test command should be confirmed from the final frontend package configuration before adding a test command here.

## Security Notes

- Keep backend secrets and database credentials in environment variables.
- Do not commit `.env` files containing real credentials.
- Do not expose private server-side credentials through `VITE_` variables.
- Protect privileged backend operations with server-side authentication and authorization checks.
- Validate incoming data on the backend; frontend validation alone is not a security boundary.
- Configure CORS and HTTPS appropriately for deployment.

## Deployment

Add the production URLs here after deployment.

| Component | Deployment URL |
|---|---|
| Frontend application | `FRONTEND_DEPLOYMENT_LINK` |
| Backend API | `BACKEND_DEPLOYMENT_LINK` |

**Live Demo:** `FRONTEND_DEPLOYMENT_LINK`

## Project Status

PlacementHub is an academic full-stack project under active development. The supplied React frontend contains public, student, and administrator page flows, a shared API service, session handling, and placement helper logic.

The repository's backend documentation and implementation need a final cross-check against the supplied frontend before the API reference, setup instructions, and deployment details are marked complete.

## Future Improvements

Potential areas to consider, depending on project requirements:

- Expand automated frontend and backend integration tests.
- Publish a complete API reference with request and response examples.
- Add centralized backend validation and error handling where needed.
- Improve deployment monitoring and operational logging.
- Add further placement analytics and reporting features.

## Contributors

Add the confirmed project contributors and their GitHub profiles here.

| Contributor | GitHub |
|---|---|
| Tarun Verma | [@Tarun-Verma01](https://github.com/Tarun-Verma01) |
| Team member 2 | `GitHub username pending` |
| Team member 3 | `GitHub username pending` |

---

<div align="center">

**PlacementHub — Bringing campus placement workflows together.**

</div>

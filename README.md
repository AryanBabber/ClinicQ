# ClinicQ

A full-stack clinic appointment scheduling system with role-based access (Patient/Doctor/Admin), real-time slot availability computation, and conflict-safe booking — built with a Spring Boot REST API and a React frontend.

## Overview

ClinicQ lets patients browse doctors, view real availability, and book appointments without double-booking. Doctors manage their own working hours and daily schedule. Admins provision doctor and admin accounts through a protected endpoint, separate from public patient self-registration.

Built as a second full-stack portfolio project (after [ShelfLife](../ShelfLife)), focused on a harder core problem: computing genuinely available time slots from recurring working hours and existing bookings, then guaranteeing no two patients can book the same slot.

## Tech Stack

**Backend**
- Java 25, Spring Boot (Web, Data JPA, Security)
- MySQL 8
- JWT authentication (jjwt 0.12.6), 3-role authorization (PATIENT/DOCTOR/ADMIN)
- Lombok
- Docker & Docker Compose

**Frontend**
- React (Vite)
- React Router
- Axios (token interceptors, silent refresh)
- react-day-picker (calendar UI)
- CSS Modules

## Features

- **Dual registration model:** public `/auth/register` always creates a `PATIENT` — role is never accepted from client input. `DOCTOR`/`ADMIN` accounts can only be created via an ADMIN-gated endpoint.
- **Availability computation:** given a doctor's recurring working hours and consultation length, the backend computes actual bookable time slots for any given date, filtering out anything already booked.
- **Conflict-safe booking:** overlap-detection logic (interval-overlap check) prevents double-booking, re-validated at the moment of booking (not just when slots are first displayed) to close the race-condition window between browsing and confirming.
- **Role-based authorization enforced at the API level:** route-level checks for simple cases (e.g. `/admin/**`), service-level ownership checks for nuanced cases (e.g. only the assigned doctor, the booking patient, or an admin can cancel/complete a specific appointment).
- **Doctor self-service availability management:** doctors set and remove their own recurring working hours through the UI, with duplicate-entry prevention.
- **Admin appointment override:** admins can cancel or complete any appointment on a patient's or doctor's behalf.

## Architecture Notes

- **Interval-overlap conflict detection:** `existing.start < new.end AND existing.end > new.start` — the standard check for whether two time ranges overlap, used identically in both the availability-computation step and the final booking-transaction step, so the two can never disagree about whether a slot is free.
- **One-to-one JPA relationship:** `DoctorProfile` maps one-to-one to `User` — a new relationship shape versus the one-to-many-only design of ShelfLife, used since a doctor's clinical profile (specialization, consultation length) is distinct data from their account credentials.
- **Association entity pattern (reused from ShelfLife):** `Appointment` links `User` (patient) and `DoctorProfile` (doctor) as two one-to-many relationships through a dedicated entity, since each booking carries its own date/time/status metadata that a plain many-to-many join table couldn't hold.
- **Query optimization:** the availability engine originally issued one conflict-check query per candidate time slot; refactored to fetch all of a doctor's booked appointments for a date in a single query, then check overlaps in memory — reducing ~16 DB round-trips to 1 per availability check.
- **Backend-enforced dual registration:** the public registration DTO has no `role` field at all, making privilege escalation via that endpoint structurally impossible, not just hidden in the UI.

## Project Structure
````

ClinicQ/
├── backend/ 
├── frontend/
├── db-init/ 
├── docker-compose.yml
└── README.md

````

## Running Locally

### Prerequisites
- Docker & Docker Compose
- Node.js

### Backend + Database

```bash
cp .env.example .env   # fill in your own values
docker compose up --build
```

Backend available at `http://localhost:8080`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend available at `http://localhost:5173`.

### First-time setup: creating an admin

There's no seeded admin account. Register normally via `/auth/register` (creates a PATIENT), then promote that account directly via SQL:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

Log out and back in afterward — JWTs embed role at issue time, so a fresh login is required to pick up the change.

## Known Limitations

- Refresh tokens live in `localStorage` rather than an httpOnly cookie, and aren't tracked server-side for early revocation — same tradeoff as ShelfLife, reasonable for a portfolio project but not production-grade.
- The availability-computation engine issues one query to fetch existing bookings per date-check, which is efficient, but generates candidate slots by walking fixed intervals in application code rather than in the database — fine at this scale, would need revisiting for very high-traffic scheduling.
- No appointment reminder/notification system (email/SMS) — purely in-app state.
- A doctor's own `DoctorProfile` id is currently resolved client-side by matching email against the full doctor list, rather than via a dedicated `/doctors/me` endpoint — a minor inefficiency flagged for future cleanup.

## Roadmap / Possible Extensions

- Dedicated `/doctors/me` endpoint for doctors to fetch their own profile directly
- Admin view of any doctor's schedule (currently doctors only see their own)
- Recurring/multi-week appointment booking
- Email/SMS reminders
- Custom modal component (via `createPortal`) for cancel/delete confirmations, replacing native browser dialogs

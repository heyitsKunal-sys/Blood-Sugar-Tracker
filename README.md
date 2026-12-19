# Sweety – Blood Glucose Tracker

I built Sweety as part of the Kenpath Junior Full Stack Developer assignment. It lets users record their blood glucose readings and see how their daily averages change over a month.

## Features

- Register, log in and manage your own readings.
- Add, edit or delete a reading for morning (fasting), after breakfast, after lunch or after dinner.
- Pick a date to see completed and pending slots on the dashboard.
- View the highest, lowest and average glucose levels along with the number of readings. The daily report also lists each reading by slot.

For example, if you select **15 October 2026**, the reports cover these dates.

| Report | Dates included |
| --- | --- |
| Daily | 15 October |
| Month to date | 1–15 October |
| Previous month | 1–30 September |

The chart shows the average for each day with recorded readings. Days without readings are left out.

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, shadcn/ui, Axios, Recharts |
| Backend | Node.js, Express, bcrypt, Firebase Authentication |
| Database and cache | PostgreSQL on Neon, node-postgres, Upstash Redis |
| Tests | Vitest |

## Running locally

I used Node.js 24 and npm. Run the following commands from the project root in PowerShell.

### 1. Install dependencies and create the environment files

```powershell
cd backend
npm ci
Copy-Item .env.example .env
cd ../frontend
npm ci
Copy-Item .env.example .env
cd ..
```

Skip the copy commands if you already have local `.env` files.

### 2. Set up the database and services

- **PostgreSQL** – Create a database in [Neon](https://console.neon.tech/). Open the SQL Editor and run [backend/database/schema.sql](backend/database/schema.sql) once on the empty database. This creates the `users` and `readings` tables. Copy the connection string into `DATABASE_URL` in `backend/.env`.
- **Firebase** – Create a project in the [Firebase Console](https://console.firebase.google.com/), set up Authentication and register a web app. Under Project Settings → Service accounts, generate a private key for local development. Keep the JSON file outside the repository and set `GOOGLE_APPLICATION_CREDENTIALS` to its absolute path in `backend/.env`. If Google reports that the IAM Service Account Credentials API is disabled, enable it for the same project.
- **Redis** – Create a database in [Upstash](https://console.upstash.com/) and copy its REST URL and token into `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in `backend/.env`.

In `backend/.env`, set `PORT=5000`. See the [backend example](backend/.env.example) for all variable names. Choose a `DEMO_PASSWORD` for the sample account if you plan to run the seed script.

In `frontend/.env`, set `VITE_API_URL=http://localhost:5000/api`. Fill in the four Firebase fields from the same project's web app configuration.

| [Frontend variable](frontend/.env.example) | Firebase configuration |
| --- | --- |
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

Keep database credentials, the Redis token and the Firebase private key on the backend. Only commit the example environment files.

### 3. Start the backend and load demo data

In the first terminal, run the following from the project root. You can skip `npm run seed` if you want to register your own account.

```powershell
cd backend
npm run seed
npm run dev
```

The API runs at [localhost:5000](http://localhost:5000).

### 4. Start the frontend

In a second terminal, start from the project root.

```powershell
cd frontend
npm run dev
```

Open [localhost:5173](http://localhost:5173) or the URL printed by Vite.

## Trying the demo

Sign in with **demo@sweety.example** and the password you set in `DEMO_PASSWORD`. Open Reports and select Previous Month to see a full month of sample data.

The seed script creates four sample readings per day from the start of the previous month through the day you run it. Running it again skips existing slots. A newly registered account starts with an empty dashboard because readings belong to individual users.

## Tests

From the project root, run the backend unit tests.

```powershell
cd backend
npm test
```

The 17 tests cover reading validation and report dates, including the 40 and 600 boundaries, invalid dates, leap years and the January-to-December transition.

## Notes

- I used India Standard Time for the daily cutoff. The app accepts whole numbers from 40 to 600 mg/dl and rejects future dates.
- PostgreSQL allows only four slot values. A unique constraint on `(user_id, reading_date, slot)` prevents duplicate entries even if two requests arrive together.
- Express checks the password using bcrypt and issues a Firebase custom token. The frontend exchanges it for a Firebase ID token. The API verifies that token to identify the user.
- Redis caches the last selected date for each user and report type for five minutes. Adding, editing or deleting a reading clears that user's cached reports.
- The readings API supports pagination, for example `GET /api/readings?page=1&limit=20`.

With more time, I would add automated API tests for account isolation and duplicate submissions, test the reading form in React and let users choose their time zone.


# Smart Study Planner (MERN Stack)

A student study-planning application. Students can register, log in, create study sessions, set reminder times, mark sessions as completed, and review daily progress. Each account can access only its own sessions.

## Technology
- MongoDB and Mongoose
- Express.js and Node.js
- React, Vite, React Router
- Fetch API, bcryptjs, JSON Web Token

## Project structure
- `server/` - Express REST API and MongoDB models
- `client/` - React frontend

## Requirements
Install Node.js (LTS) and create a MongoDB database (MongoDB Atlas or local MongoDB).

## Setup: backend
1. Open a terminal in the `server` folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Add your MongoDB connection string and a private JWT secret to `.env`.
5. Run `npm run dev`.

Backend runs at `http://localhost:5000`.

## Setup: frontend
1. Open a second terminal in the `client` folder.
2. Run `npm install`.
3. Optional: copy `.env.example` to `.env` and set `VITE_API_URL`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite (usually `http://localhost:5173`).

## Environment variable names
Backend (`server/.env`):
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`

Frontend (`client/.env`, optional):
- `VITE_API_URL`

Do not commit `.env` files. Never upload passwords, database credentials, or JWT secrets.

## API endpoints
| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register a student | No |
| POST | `/api/auth/login` | Login and receive JWT | No |
| POST | `/api/sessions` | Create a study session | Yes |
| GET | `/api/sessions` | List the logged-in student's sessions | Yes |
| PUT | `/api/sessions/:id` | Update an owned session | Yes |
| DELETE | `/api/sessions/:id` | Delete an owned session | Yes |

For protected endpoints, send `Authorization: Bearer YOUR_TOKEN`.

## Dashboard calculations
The dashboard calculates today's session count, completed count, completed study minutes, and completion percentage. A pending session scheduled for today is labelled `Due Now` once its reminder time has arrived. A pending session from an earlier date is labelled `Overdue`.

## Postman testing
1. Register using `POST /api/auth/register` with JSON: `{ "name": "Demo Student", "email": "demo@example.com", "password": "demo123" }`.
2. Login using `POST /api/auth/login` with the same email and password.
3. Copy the returned token.
4. Use the token as a Bearer token for the study-session endpoints.
5. Test create, list, update status, edit fields, and delete.

The sample credentials above are for local testing only. Create your own account; no preloaded test account exists.

## GitHub submission checklist
- Include both `client` and `server`.
- Include `README.md`.
- Include screenshots of Login, Dashboard, Add Session, and Progress.
- Include at least three AI prompts and a short note explaining how each output was checked.
- Do not upload `node_modules`, `dist`, or `.env`.

## AI usage record - examples to personalize
1. Prompt: "Explain how to create a Mongoose schema for a study session." Check: Compared the fields and validation rules with the project requirement.
2. Prompt: "Show how to protect Express routes using JWT middleware." Check: Tested requests with and without a valid token in Postman.
3. Prompt: "Create a React dashboard that calculates completed study minutes." Check: Tested with sample sessions and manually checked the total.

Update these examples to accurately describe the AI prompts you actually used.

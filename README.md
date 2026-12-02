# MediSync

A software engineering project for healthcare camp workflows, including patient registration, clinical questionnaires, appointments, document management and biometric login using device authentication.

## Development setup

- Frontend: React Native / Expo (`medisync/`)
- Backend: Node.js / Express (`server/`)
- Database: YugabyteDB (PostgreSQL-compatible)

Install dependencies with `npm ci` in each directory. Copy each `.env.example` to `.env` in the same directory. Configure the backend with a dedicated development database, its TLS CA certificate path and a newly generated JWT secret. The original database and schema setup are not included in this snapshot. Start the backend with `node server.js` from `server/` and the frontend with `npm start` from `medisync/`. For a physical phone, set `EXPO_PUBLIC_API_URL` to your development computer's reachable local address. Expo public environment variables must never contain secrets.

## Privacy and limitations

This is an archived educational prototype, not a production healthcare system. Use synthetic data only. Patient uploads and local credentials are excluded from version control. Authentication, authorization, document storage, transport security and dependencies require further review before any deployment. Do not connect this prototype to real patient data.

Originally developed as a group course project; this snapshot preserves the group implementation.

# MediSync

MediSync is a full-stack mobile healthcare management application designed to streamline healthcare camp operations and improve healthcare accessibility in underserved communities, particularly in rural India.

The application provides healthcare workers with a centralized platform for managing patient information, clinical assessments, appointments and medical documents.

## Key Features

- Patient registration and profile management
- Clinical questionnaires and medical history tracking
- Appointment scheduling and history
- Biometric authentication
- Medical document management
- Healthcare analytics and reporting
- Accessibility features, including text-to-speech
- RESTful API integration

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React Native, Expo |
| Backend | Node.js, Express.js |
| Database | YugabyteDB, PostgreSQL |
| Authentication | JWT, Argon2, Device Biometrics |
| Language | JavaScript |

## Project Structure

- `medisync/` — Mobile application frontend
- `server/` — Backend services and REST APIs

## Development Setup

1. Install dependencies using `npm ci` in both directories.
2. Copy the `.env.example` files to `.env` and configure the required environment variables.
3. Configure a compatible development database, TLS certificate and JWT secret.
4. Start the backend using `node server.js` from the `server/` directory.
5. Start the frontend using `npm start` from the `medisync/` directory.

The original database instance, schema setup and credentials are not included in this repository.

## Project Background

Originally developed in 2025 as a collaborative software engineering course project at Western University.

This repository preserves the application as an academic portfolio project. The recovered version has not been retested, and sensitive data and credentials have been excluded. The application is intended for demonstration using synthetic data only and requires further security review before production use.
# Wasel Palestine — Smart Mobility & Checkpoint Intelligence Platform
![NestJS](https://img.shields.io/badge/NestJS-11-red?style=for-the-badge&logo=nestjs)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-green?style=for-the-badge&logo=node.js)
![TypeScript](https://img.shields.io/badge/TypeScript-backend-blue?style=for-the-badge&logo=typescript)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue?style=for-the-badge&logo=postgresql)
![PostGIS](https://img.shields.io/badge/PostGIS-Geospatial-success?style=for-the-badge)
![TypeORM](https://img.shields.io/badge/TypeORM-ORM-orange?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Authentication-black?style=for-the-badge&logo=jsonwebtokens)
![REST API](https://img.shields.io/badge/REST-API-6f42c1?style=for-the-badge)


Wasel Palestine is a backend-focused smart mobility and checkpoint intelligence platform designed to support Palestinians in navigating daily movement challenges.
The system provides structured and up-to-date data about road conditions, checkpoints, traffic incidents, and environmental hazards through a scalable RESTful API architecture.

## Table of Contents

- [Project Scope](#project-scope)
- [Technology Stack](#technology-stack)
- [Project Overview](#project-overview)
- [External API Integrations](#external-api-integrations)
- [How to Run the Project](#how-to-run-the-project)
- [Authentication System](#authentication-system)
- [Database Design](#database-design)
- [Challenges Faced During Development](#challenges-faced-during-development)

## Project Scope

This project focuses exclusively on backend engineering, including:

- RESTful API design
- Data modeling and relational database design
- External API integration
- Authentication and security using JWT
- System scalability and performance
- Docker-based deployment

## Technology Stack

- **Backend Framework:** NestJS (Node.js)
- **Database:** PostgreSQL + PostGIS (Geospatial support)
- **ORM:** TypeORM + Raw SQL support
- **Authentication:** JWT (Access and Refresh Tokens)
- **Containerization:** Docker & Docker Compose

## Project Overview

Wasel Palestine Backend helps improve safe and informed mobility through:

- Community-submitted road and checkpoint reports
- Verified incident tracking and moderation
- Checkpoint status monitoring and history
- Route estimation with checkpoint-aware adjustments
- Location-based alerts and notifications
- Weather information by coordinates

All features are designed to support real-time awareness, operational coordination, and decision-making in unstable or low-connectivity environments.

## External API Integrations

The system integrates with external data providers:

- Geolocation / Routing API (e.g., OpenStreetMap-based services)
- Weather API for environmental conditions

It handles:

- Authentication
- Rate limiting
- Timeouts
- Caching strategies

## How to Run the Project

Follow these steps to run the Wasel Palestine Backend locally.

### 1. Install Dependencies

```bash
npm install
```

### 2. Add `docker-compose.yml`

Create a `docker-compose.yml` file in the project root and add:

```yaml
version: '3.9'

services:
  db:
    image: postgis/postgis:15-3.4
    container_name: wasel-db
    restart: always
    environment:
      POSTGRES_USER: tasneem_admin
      POSTGRES_PASSWORD: tasneem1234
      POSTGRES_DB: wasel_database
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./db/init:/docker-entrypoint-initdb.d

  app:
    build: .
    container_name: wasel-backend
    restart: always
    depends_on:
      - db
    ports:
      - "3000:3000"
    environment:
      DB_HOST: db
      DB_PORT: 5432
      DB_USER: tasneem_admin
      DB_PASSWORD: tasneem1234
      DB_NAME: wasel_database
      JWT_SECRET: your_super_secret_key
      ORS_API_KEY: your_openrouteservice_api_key
      WEATHER_API_KEY: your_openweather_api_key
      PORT: 3000

volumes:
  postgres_data:
```

### 3. Start the Server

```bash
docker compose up --build
```

### 4. Access the API

Once the server is running, the API will be available at:

```text
http://localhost:3000
```

Use Postman or a browser (GET requests only) to test the endpoints.

## Authentication System

- JWT-based authentication
- Access Token (short-lived)
- Refresh Token stored in database
- Password hashing using bcrypt
- Role-based access control ready

## Database Design

The relational schema includes:

- `users`
- `reports`
- `incidents`
- `checkpoints`
- `alerts`
- `subscriptions`
- `refresh_tokens`
- `audit_logs`

PostGIS is used for geospatial queries.

## Challenges Faced During Development

### Git Collaboration Conflict (Branching Issue)

During team collaboration, a conflict occurred in the Git workflow:

- Initially, work was pushed directly to the `main` branch instead of following a branching strategy.
- Then, a separate branch was created and modifications were made, but the changes were not properly merged back.
- Later, additional updates were introduced, which led to merge conflicts due to unsynchronized changes between branches.

**Solution:**

- A new repository structure was created to resolve the inconsistencies.
- The workflow was reorganized using a proper branching strategy.
- All updates were first pushed to feature branches.
- After stabilizing the codebase, changes were merged into the `main` branch in a controlled manner.
- The project was successfully finalized and uploaded.

**Repository Link:**

```text
https://github.com/tasneemsous/Wasel-Palestine.git
```

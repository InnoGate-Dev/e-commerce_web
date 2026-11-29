# E-Commerce Web

A full-stack e-commerce platform with a React frontend, a Go backend, PostgreSQL data storage, Redis caching, RabbitMQ messaging, and Gorse recommendation support.

## Features

- Customer shopping experience
- Product browsing and cart management
- Seller and administrator workflows
- Authentication and authorization
- Order and inventory management
- Redis-backed caching
- RabbitMQ-based messaging
- Gorse-powered product recommendations
- Docker Compose infrastructure setup
- Terraform infrastructure configuration

## Tech Stack

| Area | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Query |
| Backend | Go 1.24, Gin, PostgreSQL, Redis, RabbitMQ |
| Authentication | JWT and Google OAuth |
| Storage | Google Cloud Storage |
| Recommendations | Gorse |
| Infrastructure | Docker Compose and Terraform |

## Repository Structure

```text
.
├── backend/          # Go API and application services
├── frontend/         # React and TypeScript client
├── gorse_config/     # Gorse recommendation engine configuration
├── terraform/        # Infrastructure as code
└── docker-compose.yml
```

## Prerequisites

- Go 1.24 or later
- Node.js 18 or later
- npm or Bun
- Docker and Docker Compose
- PostgreSQL, Redis, and RabbitMQ (or use Docker Compose)
- Google Cloud credentials, if cloud storage is enabled

## Quick Start

### 1. Clone the repository

```bash
git clone https://github.com/InnoGate-Dev/e-commerce_web.git
cd e-commerce_web
```

### 2. Start supporting infrastructure

```bash
docker compose up -d
```

The Compose configuration exposes:

- PostgreSQL on `localhost:5433`
- Redis on `localhost:6377`
- RabbitMQ AMQP on `localhost:5672`
- RabbitMQ management UI at `http://localhost:15672`

Default Compose credentials:

- PostgreSQL: `dbuser` / `password`, database `ecom-manager`
- RabbitMQ: `guest` / `guest`

### 3. Configure the backend

```bash
cd backend
cp .env.example .env
```

Update `.env` with the database, Redis, RabbitMQ, JWT, email, Google Cloud Storage, and other service settings required by your environment.

### 4. Start the backend

```bash
cd backend
go mod download
go run ./cmd/api
```

Check the backend README and Makefile for additional build, database, and service commands.

### 5. Configure and start the frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the Vite development URL printed in the terminal, commonly `http://localhost:5173`.

## Frontend Scripts

Run these commands from `frontend/`:

```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run build:dev # Create a development-mode build
npm run lint      # Run ESLint
npm run preview   # Preview a production build
```

## Backend

The backend is a Go application organized around the `cmd`, `internal`, `db`, and `scripts` directories. It uses SQL-generated database code and exposes APIs for the frontend.

Useful backend files:

- `backend/.env.example` — environment variable template
- `backend/README.md` — backend-specific documentation
- `backend/EMAIL_SETUP.md` — email provider setup
- `backend/Makefile` — database and development commands
- `backend/sqlc.yaml` — SQL code generation configuration

## Environment Configuration

Create local environment files from the provided examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Do not commit secrets or real credentials. Environment files and cloud credentials should remain local or be supplied through an appropriate secrets manager.

## Infrastructure

The `terraform/` directory contains infrastructure configuration for deploying the application. Review provider credentials and variable values before applying it:

```bash
cd terraform
terraform init
terraform plan
terraform apply
```

## Development Notes

- Run Docker Compose at the repository root.
- Keep backend and frontend environment configuration separate.
- Inspect service logs if a container or application does not start:

```bash
docker compose logs -f
```

- PostgreSQL data, Redis data, and RabbitMQ data are persisted in Docker volumes.

## License

No license has been declared for this repository. Add a license before using or distributing the project under specific terms.

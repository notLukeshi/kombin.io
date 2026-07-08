# Konbini Inventory Management System

Back-office admin dashboard for a Japanese convenience store inventory workflow.

## Stack

- Frontend: Next.js, React, Tailwind CSS, lucide-react
- Backend: FastAPI, SQLModel, PyMySQL
- Database: MariaDB initialized from `schema.sql`
- Object storage: MinIO for product images

## Run

```bash
cd kombin.io
docker compose up --build
```

Open:

- Web: http://localhost:3000
- API: http://localhost:8000/health
- MinIO console: http://localhost:9001

Default seeded login:

- Employee code: `admin`
- Password: `admin12345`

For custom secrets, copy `.env.example` to `.env` and update values before starting the stack.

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

Default demo logins:

- Admin: employee code `admin`, password `admin12345`
- Manager: employee code `manager`, password `manager12345`
- Clerk: employee code `clerk`, password `clerk12345`

The SQL seed also includes named staff from the sample transaction history. The three accounts above are the stable RBAC demo accounts.

If you started the database before these demo accounts existed, restart the API once:

```bash
docker compose restart api
```

For custom secrets, copy `.env.example` to `.env` and update values before starting the stack.

# HostelPulse

HostelPulse is a React/Vite client with a Spring Boot and PostgreSQL API foundation. The API stores accounts and posts centrally, provides an admin-only moderation queue, and validates uploaded images on the server.

## Current status

The React screens still use browser `localStorage`; they do not yet call the API. The API is therefore a backend foundation and is not yet a complete multi-student release. The existing demo access code is not authentication and must not be used to protect a deployment. The browser now rejects non-JPEG/PNG/WebP files and images over 3 MB; the backend independently enforces a 3 MB limit and checks file signatures.

New user posts are `PENDING`, so they are not shown in the public feed until an administrator approves them. This is a manual content-safety gate, not automatic inappropriate-image detection. Never claim guaranteed anonymity: the API associates posts with an account internally for abuse handling, while its public feed omits author identity.

## Local prerequisites

- Java 21
- Maven 3.9+
- Docker Desktop (or PostgreSQL 17)
- Node.js 20+

## Start PostgreSQL and API

In PowerShell, from this repository root:

```powershell
$env:DATABASE_PASSWORD = "replace-with-a-long-local-password"
docker compose up -d postgres
$env:DATABASE_USER = "hostelpulse"
$env:BOOTSTRAP_ADMIN_EMAIL = "your-email@example.com"
$env:BOOTSTRAP_ADMIN_PASSWORD = "replace-with-a-unique-password-of-at-least-16-characters"
$env:CORS_ORIGIN = "http://localhost:5173"
Set-Location backend
mvn spring-boot:run
```

The API is at `http://localhost:8080`. The first startup creates the PostgreSQL schema through Flyway. The administrator is created from environment variables; no admin credential is committed to the repository. Keep these secrets private. To run without an admin account, leave both bootstrap variables unset.

## API outline

- `POST /api/auth/register` creates a student account. Passwords are stored with BCrypt.
- `GET /api/auth/me` returns the signed-in account and role.
- `GET /api/posts?kind=CHAT` lists approved posts (up to 200).
- `POST /api/posts` accepts authenticated multipart form data: `post` JSON plus optional `image`.
- Admin: `GET /api/admin/posts?status=PENDING`, `POST /api/admin/posts/{id}/publish`, and `DELETE /api/admin/posts/{id}`.

HTTP Basic authentication is used for this initial API foundation. Deploy it only behind HTTPS, and replace it with a production session/OIDC flow before broad release. Configure `DATABASE_URL`, `DATABASE_USER`, `DATABASE_PASSWORD`, `CORS_ORIGIN`, `UPLOADS_DIR`, and bootstrap admin credentials through the hosting provider's secret manager. Back up PostgreSQL and uploaded files separately.

## Frontend

```powershell
Set-Location hostelpulse
npm install
npm run dev
```

The client/API integration, account screens, admin moderation UI, reporting, rate limiting, and a managed image-moderation service remain to be implemented before opening this to all hostel students.

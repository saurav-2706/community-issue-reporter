# Community Issue Reporter

A MERN app where people can report local problems, like potholes or broken
streetlights, and check when they get fixed.

## Requirements

- Node.js 20.19 or newer
- npm 10 or newer
- MongoDB running locally, or a MongoDB connection URI

## Getting started

1. Copy `.env.example` to `.env`, set `MONGODB_URI` if needed, and set
   `JWT_SECRET` to at least 32 characters of cryptographically random data.
2. Install dependencies with `npm install`.
3. Start the API and web app with `npm run dev`.
4. Open the Vite URL shown in the terminal (by default `http://localhost:5173`).
5. Check the API at `http://localhost:5000/api/health`.

The client proxies `/api` requests to the local Express server. The server
connects to MongoDB before it starts listening.

## Resident features

- Browse public reports and filter by search text, category, and status.
- Create an account or sign in to submit a report.
- Submit a report with a category, written location, optional coordinates, and
  optional HTTP/HTTPS photo URL.
- Open a report to see its details and status history.

The API currently provides:

- `POST /api/auth/register` and `POST /api/auth/login`
- `GET /api/issues` with optional `q`, `category`, `status`, `page`, and `limit`
  query parameters
- `GET /api/issues/:id`
- `POST /api/issues` (requires `Authorization: Bearer <token>`)
- `PATCH /api/issues/:id/status` (requires an admin bearer token)

Issue categories are Roads, Lighting, Waste, Water, Parks, and Other. Reports
start in `reported`; later status changes are managed by staff.

Sign-in and registration requests are rate-limited per client IP. Public report
pagination is capped to avoid expensive deep-offset queries. Photo URLs are
shown as explicit external links rather than loaded automatically, so merely
viewing a report does not contact the photo host.

Admins can update issues in order: `reported` → `acknowledged` →
`in_progress` → `resolved`. Each change may include a public progress note and
is recorded in the issue history. Public registration always creates a
resident account; an existing account must be promoted to admin by an operator
with trusted database access. Run the server unit tests with `npm test`.
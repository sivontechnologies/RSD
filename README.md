# Rawat Studio — Digital Agreement Platform

A clean, modular, zero-OTP Digital Agreement Web Application crafted for **Rawat Studio**. Issue shareable client signing links in seconds, render contracts on a luxury editorial document sheet, capture responsive touch/desktop digital signatures, permanently lock signed records with audit metadata, and generate print-ready PDFs.

---

## Architecture & Folder Structure

The codebase is organized as a modular TypeScript workspace monorepo with strictly separated responsibilities:

```text
Agreement/
├── shared/                         # Shared contract template, parser & TypeScript types
│   ├── agreementTemplate.ts        # Central editable Rawat Studio master agreement text
│   ├── parser.ts                   # {{client_name}} & {{agreement_date}} placeholder engine
│   ├── types.ts                    # Shared API, record & brand interfaces
│   └── index.ts
│
├── backend/                        # Express + SQLite REST API & PDF engine (Port 4000)
│   └── src/
│       ├── config/env.ts           # Environment loader & typed configuration
│       ├── db/
│       │   ├── schema.sql          # SQLite table & index definitions
│       │   ├── connection.ts       # WAL-enabled SQLite connection bootstrapper
│       │   └── agreementRepository.ts # Queries & atomic pending -> signed locking
│       ├── middleware/
│       │   ├── authMiddleware.ts   # HMAC-SHA256 admin session token auth
│       │   └── errorHandler.ts     # Centralized error & Zod validation handler
│       ├── validation/schemas.ts   # Request payload validation schemas
│       ├── services/pdfService.ts  # Print-ready Rawat Studio PDF & SHA-256 audit stamp
│       ├── controllers/            # Separated admin & public signing controllers
│       └── routes/                 # /api/admin/* and /api/public/* routers
│
├── admin/                          # Rawat Studio Admin Panel SPA (Port 5173 -> /admin)
│   └── src/
│       ├── components/             # Login, Header, MetricsBar, Table, Drawer, PDF Modal
│       └── services/adminApi.ts    # Typed admin REST client
│
├── client/                         # Public Client Signing SPA (Port 5174 -> /sign/:token)
│   └── src/
│       ├── components/             # Editorial ContractSheet, SignaturePadBox, Confirmation
│       └── services/signingApi.ts  # Typed public signing REST client
│
├── .env.example                    # Environment configuration template
└── package.json                    # Unified workspace scripts
```

---

## Quick Start & Run Instructions

### Prerequisites
- **Node.js v22.5+ or v24+** (uses Node's built-in `node:sqlite` engine—zero native C++ build tools required)
- **npm 10+**

### 1. Configure Environment Variables

Copy `.env.example` to `.env` in the root folder and customize your studio credentials if desired:

```powershell
Copy-Item .env.example .env
```

Default local `.env` values:
- **Admin Studio PIN**: `2026`
- **Admin Email**: `admin@rawatstudio.com`
- **Admin Password**: `rawatstudio2026`

### 2. Install Dependencies

From the project root:

```powershell
npm install
```

### 3. Start All Services (Backend + Admin + Client)

```powershell
npm run dev
```

This launches all three services concurrently:
- **Admin Panel**: `http://localhost:5173/admin`
- **Client Signing App**: `http://localhost:5173/sign/:token` (proxied seamlessly) or directly on `http://localhost:5174/sign/:token`
- **Backend REST API**: `http://localhost:4000/api/health`

*(The SQLite database and `backend/src/db/schema.sql` are automatically initialized at `backend/data/rawat_studio.sqlite` on first startup.)*

---

## Editing the Master Agreement Text

Open [`shared/agreementTemplate.ts`](./shared/agreementTemplate.ts) to edit the pre-defined Rawat Studio contract at any time:

- Edit `title`, `subtitle`, `preamble`, `clauses`, or `acknowledgment` in plain text.
- Use `{{client_name}}` and `{{agreement_date}}` anywhere in headings or paragraphs.
- Both the live web contract sheet (`/sign/:token`) and the server-generated print PDF automatically reflect your changes.

---

## Core Workflow Summary

1. **Sign In (`/admin`)**: Authenticate using either your quick **Studio PIN** or **Email & Password** configured in `.env`.
2. **Issue Agreement**: Click **New Agreement**, enter the **Client Name** and **Agreement Date** (defaults to today, editable), and click **Generate Signing Link**.
3. **Share Link**: One-click copy the unique `/sign/:token` URL and send it to your client via WhatsApp, email, or message.
4. **Zero-Friction Signing (`/sign/:token`)**: The client opens the link directly (no login, no OTP), reviews the populated Rawat Studio contract sheet on mobile or desktop, signs on the touch-responsive signature pad, and clicks **Sign & Accept Agreement**.
5. **Permanent Lock & Audit PDF**:
   - Atomically transitions status from `pending` to `signed` so the link can never be re-signed or altered.
   - Captures `signed_at` UTC timestamp, client IP address, browser User-Agent, and a SHA-256 verification digest.
   - Generates a high-resolution A4 Rawat Studio PDF available for immediate download by both the client and the studio admin.

---

## Verification & Production Build

```powershell
# Type-check all 4 workspaces
npm run typecheck

# Build production bundles
npm run build
```

# Crete Chem — Construction Chemicals Catalog & Admin Dashboard

A clean, zero-Prisma Next.js + **Supabase PostgreSQL** (`pg`) single-page catalog landing page and authenticated Admin Dashboard for **Crete Chem** (*We Understand Concrete*).

## Features

- **Single-Page Product Catalog**: Products organized under **Services → Subcategories → Products**, with service tabs, subcategory filter pills, and live search.
- **Direct WhatsApp Quotation & Google Maps Directions**: Every CTA and product card links directly to WhatsApp (`+923008548956`) pre-filled with `"I want a quotation of your products"`, and Directions buttons open your Google Maps address.
- **Protected Admin Dashboard (`/admin`)**:
  - Secure email/password login (`bcryptjs` + signed HTTP-only JWT cookie).
  - Full CRUD for **Services**, **Subcategories**, **Products**, and **Site Settings & Maps**.
- **Supabase + Vercel Ready (Zero Prisma)**:
  - Uses pure `pg` with Supabase pooler SSL handling (`sslmode` normalized cleanly — no self-signed cert or Prisma binary errors).
  - Auto-detects `DATABASE_URL`, `POSTGRES_URL`, `POSTGRES_URL_NON_POOLING`, `POSTGRES_PRISMA_URL`, or `SUPABASE_DB_URL`.
  - Automatically creates all 5 PostgreSQL tables and seeds all 5 services, 25 subcategories, 27 sample products, settings, and default admin login on first request.
  - Built-in `/api/health` endpoint to verify live Supabase connectivity.

## Deploying to Vercel with Supabase

1. Push the files inside `crete-chem/` to the root of your GitHub repository and import it into [Vercel](https://vercel.com).
2. Connect **Supabase**:
   - **Option A (1-click in Vercel):** Open your Vercel project → **Storage → Connect Database → Supabase** and link your Supabase project. This automatically adds `POSTGRES_URL` and `POSTGRES_URL_NON_POOLING`.
   - **Option B (Manual URI):** In **Supabase Dashboard → Connect → Transaction Pooler (port 6543) or Session Pooler (port 5432)**, copy the PostgreSQL URI and add it as `DATABASE_URL` in **Vercel → Settings → Environment Variables**.
3. In **Vercel → Settings → Environment Variables**, also add:
   - `JWT_SECRET` *(any long random string)*
   - `ADMIN_EMAIL` *(optional, defaults to `admin@gmail.com`)*
   - `ADMIN_PASSWORD` *(optional, defaults to `Tm8@123`)*
4. Click **Deploy**, then open `/api/health` on your Vercel URL to confirm `"ok": true, "database": "supabase"`.

### Default Admin Credentials
- **Email**: `admin@gmail.com`
- **Password**: `Tm8@123`

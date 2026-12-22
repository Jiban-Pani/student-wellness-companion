# AI Student Wellness & Exam-Stress Companion

A student-facing study and wellness companion with private journal entries, optional Gemini-powered reflections, charts, a study planner, and support information. It is not a clinical or diagnostic tool.

## Stack
- Next.js 15 App Router, TypeScript, Tailwind CSS
- MongoDB Atlas with Mongoose
- Password authentication with bcryptjs and signed, HTTP-only session cookies
- One-time password reset links sent through SMTP (for example, Gmail App Password)
- Google Gemini API, Zod, Recharts, Vercel

## Setup

1. Install Node.js 20 or later.
2. Create a MongoDB Atlas cluster and database user. In Atlas Network Access, allow access from the deployment environment. Prefer the narrowest practical IP access policy; do not publish database credentials.
3. Copy `.env.example` to `.env.local`.
4. Fill in `MONGODB_URI`. URL-encode special characters in the database username/password. Keep this value server-side.
5. Set `AUTH_SECRET` to a random secret with at least 32 characters. Example generation command in PowerShell: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
6. Add `GEMINI_API_KEY` and optionally `GEMINI_MODEL`.
7. Configure SMTP for password reset. For Gmail, enable 2-Step Verification and create an App Password. Put that App Password in `SMTP_PASS`; never use or share your normal Gmail password. Set `SMTP_FROM` to a sender address authorized by that SMTP account.
8. Set `APP_URL=http://localhost:3000` locally. In production, use the exact HTTPS Vercel URL.
9. Run:
   ```bash
   npm install
   npm run dev
   ```
10. Open `http://localhost:3000`, create an account, then test sign in, journal, and sign out.

## Authentication and password reset
- Register and sign in at `/login`.
- Forgot password is at `/forgot-password`.
- Reset links are single-use and expire after 30 minutes.
- Reset tokens are stored as SHA-256 hashes, not as raw tokens.
- Passwords are hashed with bcrypt.
- Session cookies are HTTP-only, same-site, and secure in production.
- The forgot-password response does not disclose whether an email address has an account.
- SMTP must be configured for reset emails to be delivered. Do not test with real personal information; use a test account.

## Data model
- `users`: name, normalized email, bcrypt password hash, password-reset token hash and expiry.
- `journalentries`: user-owned journal entries and optional AI result.
- `aiusages`: per-user daily AI request count (20 requests/day).

Every journal query is scoped to the authenticated user's ID. Do not remove that ownership filter.

## Deploy on Vercel
Add all required variables from `.env.example` in Vercel Project Settings → Environment Variables. Set `APP_URL` to the production HTTPS domain. Redeploy after changing environment variables. In MongoDB Atlas, configure network access for the deployed app and use a dedicated least-privilege database user.

## GitHub teamwork
Commit `package.json` and `package-lock.json`. Each teammate should work on a separate branch and open a pull request. Do not commit `.env.local`, API keys, SMTP passwords, or MongoDB credentials.

## Security and privacy notes
This project stores journal content, which may be sensitive. Use only test data during development, keep database access private, and never share journal contents or credentials in screenshots. AI suggestions are general wellness support, not medical advice. Distress detection is keyword-based and can miss context; it is not a safety monitor. In an emergency, contact local emergency services or a trusted adult.

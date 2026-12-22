# Security review (run before each release)
- [ ] `git ls-files` shows no `.env.local` file
- [ ] `MONGODB_URI`, `AUTH_SECRET`, `GEMINI_API_KEY`, and SMTP credentials are server-only
- [ ] Passwords are bcrypt-hashed; session cookies are HTTP-only and secure in production
- [ ] Password reset tokens are hashed, expire, and can only be used once
- [ ] Every journal query filters by the authenticated `userId`
- [ ] API returns 401 when signed out
- [ ] No console.log of journal text or secrets
- [ ] Support numbers rechecked against official sources
- [ ] `npm audit` reviewed
Known limits: keyword distress detection misses many phrasings (especially non-English); Gemini receives entry text when the student presses Analyze (check Google's data terms for your tier).

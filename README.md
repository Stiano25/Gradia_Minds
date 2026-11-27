# Gradia Minds

## Pilot brief: accounts, consent, payments and parent reports

Version 2, 27 Nov 2026. From Stiano. Repo: github.com/Stiano25/EduVibe-Ke, branch `main`.

## 0. Context

**The pilot.** Starts Monday 30 Nov with about 10 real families. Children are joining Grade 7, 8 or 9 in January 2027. Maths only. The pilot week (1 to 7 Dec) is **free**. After that it becomes paid and more families join. We test now so we find what breaks before schools and families pay next year.

**Who does what.**
| Stiano (please don't change without asking him) | Frank |
|---|---|
| Lesson and question generation, the concept brain (maths nodes and links), the learning engine and mastery, all lesson and learner learning screens | Security fixes, family accounts and profiles with PINs, consent and age, M-Pesa payments, parent report and weekly summary, pilot feedback |

**Deadline.** Tasks 1 to 7 are live by Monday. Bugs can be fixed during the pilot week.

**How the code works today (so you don't have to dig):**
- Auth is custom JWT + bcrypt, not Supabase Auth. Tokens: `backend/utils/jwt.js` (access 24h, refresh 30d). Login and register: `backend/learner/controllers/authController.js`, routes in `backend/learner/routes/index.js:26-27`.
- `backend/middleware/auth.js:19-26` puts `req.user = { id, role, grade, email, name }` from the JWT. `requireRole` is at `:37-47`.
- Users table: `id, name, email, role, avatar, created_at, updated_at, grade, password_hash` (`backend/database/migrations.sql:4-16`, plus `migration_add_learner_features.sql`, `migration_add_password.sql`). Role check allows `admin, learner, parent` (`migration_add_parent_role.sql`).
- Learner routes use `authenticate + requireRole('learner')` (`backend/learner/routes/index.js:34`). Learning data is written by `req.user.id` (e.g. `stepPathService.js:36`, `learnerController.js:258`).
- Parent routes: `backend/parent/routes/index.js` (`requireRole('parent')` at `:10`), service `backend/parent/services/parentDashboardService.js`. Parent–child links: `parent_child_links` (`migration_parent_child_links.sql`).
- Frontend: token and user are in **sessionStorage** (`token`, `user`), store `frontend/src/store/useAuthStore.ts`. API client `frontend/src/lib/api.ts` adds `Authorization: Bearer`. Route guard `ProtectedRoute` in `frontend/src/App.tsx:86-111`. Pages: `frontend/src/pages/landing/Login.tsx`, `Signup.tsx`, `frontend/src/pages/parent/ParentDashboard.tsx`.
- Migrations: SQL files `backend/database/migration_<topic>.sql`, applied in the Supabase SQL editor (or `npm run migrate`). `run-migration.js` is a stub.
- Tests: `cd backend && npm test` (node:test, `backend/test/*.test.js`). There are no route tests yet. Add `supertest` for the new routes.

Work on a branch and open one PR per task (or per two small tasks), so Stiano can follow.

---

## Task 1. Close the security holes (do first, about half a day)

Steps:
1. `frontend/src/pages/landing/Login.tsx:173-193`: delete the "Quick Demo Accounts" block. It shows `admin@eduvibe.com / Admin@123456` and `parent@eduvibe.com / Parent@123456` to anyone.
2. Change the passwords of those two accounts in the live database (they were public).
3. `backend/create-admin.js:9-10`: remove the hardcoded password. Read `ADMIN_EMAIL` and `ADMIN_PASSWORD` from env and refuse to run without them.
4. `authController.js`: remove the role guessing from email or name (`:9-17`, `:46`). Public register always creates a **parent** account (see Task 2). Ignore any `role` in the request body. Admins are only made by the script.
5. Check that no endpoint returns `password_hash` (search for `select('*')` on `users`).

Done when: the login page has no demo buttons; sending `role: 'admin'` or `'learner'` to register still creates a parent; a test covers this.

## Task 2. Family accounts like Netflix (about 1.5 days)

How it should feel: the parent signs up once. Anyone in the family logs in with the family email and password, sees "Who is learning?", taps a profile and types its 4-digit PIN. Children are teenagers, so a PIN is **required** on every child profile (we are also teaching them to handle digital security).

Data model (Stiano's advice; your call on details):
- Keep each child as a row in `users` with `role = 'learner'`, no email, no password. That way all learning tables that use `user_id` keep working.
- New migration `migration_family_profiles.sql`:
  - `users`: add `parent_id uuid null references users(id) on delete cascade`, `pin_hash text`, `birth_month int`, `birth_year int`, `profile_failed_pins int default 0`, `profile_locked_until timestamptz`. Allow `email` to be null for learners (check the current constraint).
  - `users.grade` = the grade the child **joins in January 2027** (7, 8 or 9). Add `grade_year int` (2027) so we can move grades up each January later.
  - The parent also gets a `pin_hash` (the parent profile is PIN-locked too, so children cannot open payments or delete data).
  - Keep `parent_child_links` for now but stop using its "link by email" flow. Fill it automatically when a child profile is created (or replace it with `parent_id`; just keep the parent report reading one source).

Backend steps:
1. `POST /api/auth/register`: name, email, password, phone (M-Pesa number), `is_adult: true`, `privacy_version`. Creates the parent and their PIN (or asks for the PIN on first login). Rejects if `is_adult` is not true. Saves consent (Task 3).
2. `POST /api/auth/login`: email + password. Returns an **account token** (role `account`, holds parent id) that can only call the profile endpoints below.
3. `GET /api/profiles`: the family's profiles (parent + children): id, display name, avatar, type. No PIN data.
4. `POST /api/profiles/:id/enter` with `{ pin }`: checks the bcrypt PIN. Wrong 5 times → lock that profile for 15 minutes. Right → returns a **profile token**:
   - child → role `learner`, `req.user.id` = the child id, plus `parent_id`;
   - parent → role `parent`.
5. Parent-only (profile token with role `parent`):
   - `POST /api/profiles/children`: create a child: display name, grade (7, 8, 9), birth month and year, avatar, PIN, consent tick (Task 3). Maximum 6 children per family.
   - `PATCH /api/profiles/children/:id`: edit name, avatar, grade.
   - `POST /api/profiles/:id/reset-pin`: reset a child's PIN, or the parent's own (needs the account password).
6. Make sure a learner token can **never** reach `/api/parent/*`, payments or profile management, and that a child can only read their own data (check every learner controller uses `req.user.id`, never an id from the URL or body).
7. "Switch profile" just returns to `GET /api/profiles` with the account token. Keep the account token for about 30 days (refresh) so families don't type the password every day. The profile token is short (e.g. 12 hours).

Frontend steps
1. `Signup.tsx`: parent-only signup (name, email, phone, password, "I am 18 or older", privacy notice tick with a link). Remove the learner/parent role choice.
2. New page "Who is learning?" after login: profile cards, "+ Add child" (parent PIN needed), PIN pad screen.
3. New parent settings page: children list, add/edit child, reset PIN, delete child data, delete account, payment (Task 4).
4. `useAuthStore.ts`: hold both tokens (account and profile); `api.ts` sends the profile token for learning and parent calls and the account token for profile calls. `ProtectedRoute` sends a user with only an account token to the profile picker.

Done when: a parent can sign up, add 2 children with PINs, log out, log in, pick a child, enter the PIN and land on the learner home; 5 wrong PINs lock the profile; a child token gets 403 on parent routes. Route tests cover these.

## Task 3. Consent and age (Kenya Data Protection Act 2019) (about half a day, alongside Task 2)

Steps:
1. Migration `migration_consent.sql`: table `consent_records (id, parent_id, child_id null, type, notice_version, accepted_at, ip, user_agent)`. Types: `parent_terms` (at signup), `child_data` (each child profile), `withdrawn`.
2. Register needs `is_adult` and the privacy tick → write `parent_terms`. Creating a child needs the consent tick → write `child_data`. No consent, no profile.
3. Privacy notice page at `/privacy` (public), versioned (`notice_version`, e.g. `2026-11-27`). Plain words: what we collect (parent name, email, phone; child display name, grade, birth month and year, learning answers), why (teach and report progress), who sees it (the family, our team), how long, how to delete. Stiano gives or approves the final text; put a placeholder until then.
4. Delete:
   - `DELETE /api/profiles/children/:id` (parent PIN): deletes the child and all their learning data (cascade or explicit deletes per table; list the tables in the PR) and writes a `withdrawn` record.
   - `DELETE /api/account` (password): deletes the whole family.
5. Collect **only** the fields above. No child photos, phone numbers, school names or full birth dates.


Done when: no parent or child can be created without a consent record; deleting a child removes their rows (show a test); `/privacy` is reachable from signup and the footer.

## Task 4. M-Pesa payments (connect your existing STK push code) (about 1.5 days)

Plans (amounts set by admin, never hardcoded):
| Plan | Period | Charged per |
|---|---|---|
| Family monthly | 30 days | family |
| Child monthly | 30 days | each child |
| Family weekly ("lipa mdogo mdogo") | 7 days | family |
| Child weekly | 7 days | each child |
| Should have a free trial period of 1 day |

Steps:
1. Migration `migration_payments.sql`:
   - `plans (id, code, name, period_days, per_child bool, amount_kes int, active bool)`
   - `subscriptions (id, parent_id, plan_id, children_count, status [pending, active, expired, cancelled], starts_at, ends_at)`
   - `payments (id, parent_id, subscription_id, phone, amount_kes, checkout_request_id unique, merchant_request_id, mpesa_receipt, status [pending, success, failed, cancelled, timeout], result_code, result_desc, raw_callback jsonb, created_at)`
   - `families_pilot` flag: `users.is_pilot bool` on the parent (or a `pilot_until` date).
2. `GET /api/plans` (public): active plans with amounts.
3. `POST /api/payments/stk` (parent profile only): plan id, phone (default: the parent's phone). Price = amount × children for per-child plans. Send the STK push, save a `pending` payment with `checkout_request_id`.
4. `POST /api/payments/mpesa/callback` (public, called by Safaricom): find by `checkout_request_id`, save the raw body, set success or failed. On success, create or extend the subscription (`ends_at` = later of now or current end + period). Must be **idempotent**: the same callback twice must not extend twice. Check the amount matches.
5. Pending payments with no callback after about 2 minutes: query STK status (Daraja query API) and update, so a parent is not stuck on "waiting".
6. `GET /api/payments/status/:id` for the frontend to poll after the push; `GET /api/payments/history` for the parent.
7. Access gate: middleware on learner learning routes. Allow if the family has an active subscription **or** `is_pilot` is true (pilot week free). Otherwise return 402 and the frontend shows "Ask a parent to renew". Turn the gate on only after the pilot week; for now it must exist and be tested.
8. Admin: set plan amounts and mark families as pilot (a simple admin page).
9. Env vars: put Daraja keys in env (`MPESA_CONSUMER_KEY`, `MPESA_CONSUMER_SECRET`, `MPESA_SHORTCODE`, `MPESA_PASSKEY`, `MPESA_CALLBACK_URL`, `MPESA_ENV`); never in code. 
10. Frontend: in parent settings, "Choose a plan" → plan cards → phone number → "Check your phone" → success or failed message, plus payment history.

Done when: a real small payment on a live number creates an active subscription; a repeated callback does not double it; a failed or cancelled payment shows clearly; tests cover the callback and the gate.

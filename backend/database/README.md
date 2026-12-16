# Database Migration Guide

## Quick Migration (Recommended)

The easiest way to create the database tables is through Supabase's SQL Editor:

1. **Open SQL Editor**: https://app.supabase.com/project/evmvruqclyhfeuycuezi/sql/new

2. **Copy the migration file**: Open `backend/database/migrations.sql` and copy ALL its contents

3. **Paste and Run**: 
   - Paste into the SQL Editor
   - Click "Run" button (or press Ctrl+Enter)
   - Wait for "Success" message

4. **Verify**: Run `npm run test-connection` to verify tables were created

## What the Migration Creates

The migration script creates:
- ✅ `users` table - User accounts (admin/learner/parent)
- ✅ `curriculum_designs` table - Curriculum designs by grade
- ✅ `subjects` table - Subjects from curriculum designs
- ✅ `strands` table - Strands (AI-generated from PDFs)
- ✅ `lessons` table - Lessons (AI-generated from strands)
- ✅ `notes` table - Educational notes
- ✅ `quizzes` table - Quizzes
- ✅ `parent_child_links` table - Parent-to-child account links
- ✅ Indexes for performance
- ✅ Automatic `updated_at` triggers

## Alternative Methods

### Using Supabase CLI (if installed)
```bash
supabase db push
```

### Using the Helper Script
```bash
npm run migrate
```
This will verify your connection and provide step-by-step instructions.

## Troubleshooting

**Error: "relation does not exist"**
- Tables haven't been created yet. Run the migration.

**Error: `Could not find the table 'public.parent_child_links' in the schema cache`**
- The parent dashboard code is deployed, but the table has not been created in this Supabase project.
- Run `backend/database/migration_parent_child_links.sql` in Supabase SQL Editor, or run the complete `backend/database/migrations.sql` file.

**Error: "permission denied"**
- Make sure you're using the correct Supabase project
- Check that your service role key is correct in `.env`

**Error: "duplicate key value"**
- Some tables may already exist. This is okay - the migration uses `CREATE TABLE IF NOT EXISTS`

## After Migration

Test your connection:
```bash
npm run test-connection
```

Start the server:
```bash
npm start
```

Test the API:
- Health: http://localhost:3000/api/health
- Dashboard: http://localhost:3000/api/admin/dashboard/metrics

## M-Pesa Payments

Apply `migration_family_profiles.sql` before `migration_payments.sql` in the
Supabase SQL Editor. The payment migration adds the plan, subscription, and
payment tables, callback settlement functions, and the one-time free-trial
activation function.

Set the Daraja sandbox credentials in `backend/.env` using the
`MPESA_*` variables in `.env.example`. For local callbacks, expose the backend
with ngrok and set `MPESA_CALLBACK_URL` to the public HTTPS callback endpoint:
`/api/payments/mpesa/callback`.

Learner subscription enforcement remains off unless the backend environment sets
`SUBSCRIPTION_GATE_ENABLED=true`. When enabled, it includes a 1-hour post-expiry
grace period; pilot families continue to be allowed according to `is_pilot` and
`pilot_until`.

Apply `migration_subscription_reminders.sql` after `migration_payments.sql` to
add WhatsApp reminder tracking columns and the `expire_elapsed_subscriptions`
cleanup function.






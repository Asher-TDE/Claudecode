# Supabase Setup

## 1. Create a project
Go to [supabase.com](https://supabase.com), create a new project, and note your **Project URL** and **anon public key**.

## 2. Run the migration
Open **SQL Editor** in your Supabase dashboard, paste the contents of `migrations/001_schema.sql`, and run it. This creates all tables, RLS policies, and indexes.

## 3. Configure Auth
In **Authentication → Settings**:
- Set **Site URL** to your Vercel deployment URL (e.g. `https://markify.vercel.app`)
- Add `https://markify.vercel.app/auth/callback` to **Redirect URLs**
- Enable **Email confirmations** (recommended for production)

## 4. Add environment variables
Copy `.env.example` to `.env.local` and fill in:
```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

In Vercel, add these same variables under **Project → Settings → Environment Variables**.

## Tables created

| Table | Purpose |
|---|---|
| `profiles` | One row per user; stores role (marketer/hiring_manager), name, city |
| `marketer_profiles` | Career details, specialisms, LinkedIn, bio, AI seniority score |
| `hiring_manager_profiles` | Company info, typical hiring needs |
| `shortlists` | HM-saved candidate lists |
| `screening_batches` | AI pipeline job tracking |

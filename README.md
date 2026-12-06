# apna-vendor
APNA VENDOR — a multilingual local vendor discovery platform for Gurugram

## Supabase admin setup

The app includes a Supabase-backed review/report workflow and a protected admin section at `/#admin`. Authorization is enforced in PostgreSQL with RLS and a SECURITY DEFINER RPC; the hidden route and frontend role checks are not authorization.

1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/migrations/20261206000000_secure_vendor_admin.sql`.
   If that migration was already applied before profile deletion was added, also run `supabase/migrations/20261206000001_admin_profile_delete.sql`.
3. Create an admin account in Supabase Authentication and copy its user UUID.
4. In SQL Editor, assign the role server-side:
   ```sql
   update public.app_users
   set role = 'admin'
   where id = '<AUTH_USER_UUID>';
   ```
   Do not expose the service-role key or allow users to change their own role.
5. Copy `.env.example` to `.env.local` and set the public Supabase project URL and anon/publishable key:
   ```text
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
6. Run `npm install && npm run dev`.

Never add the Supabase service-role key to a Vite variable or source file. The anon key is public and only grants the permissions described by RLS.

### GitHub Pages deployment

Add the public Supabase values as GitHub Actions repository secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The existing workflow passes them into the Vite build. In Supabase, add `https://<github-user>.github.io/apna-vendor/` to Authentication → URL Configuration → Redirect URLs and allowed origins as required.

The static demo profiles include clearly marked demo phone and email details. Replace them with verified vendor-owned contact details before production use.

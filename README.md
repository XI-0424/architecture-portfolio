# XI — Architecture & Interior Portfolio (v2)

React + Vite portfolio with a bilingual public site and a password-protected content management area.

## Features
- Traditional Chinese / English public portfolio
- Architecture / Interior Design / 3D Visualization categories
- Supabase database for projects and Supabase Storage for images
- Admin sign-in, create/edit/delete projects, cover upload, gallery upload
- Draft / published state and manual sort order
- Responsive desktop and mobile layout

## 1. Create and configure Supabase
1. Create a project at https://supabase.com/ and wait for it to finish provisioning.
2. Open **SQL Editor**, create a new query, paste all contents of `supabase/setup.sql`, and run it.
3. Open **Authentication > Users** and create your own user with your email and a strong password. Disable public sign-ups after the account has been created (Authentication settings).
4. Copy that user's UUID from Authentication > Users.
5. In SQL Editor, run this command after replacing the placeholder:
   ```sql
   insert into public.admin_users (user_id)
   values ('PASTE-YOUR-AUTH-USER-UUID-HERE');
   ```
6. Open **Project Settings > API** and copy the Project URL and the `anon` / publishable key. Never use the `service_role` secret in the browser.

## 2. Configure the Render website
In Render Dashboard > `xi-architecture-portfolio` > **Environment**, add:
- `VITE_SUPABASE_URL` = your Supabase Project URL
- `VITE_SUPABASE_ANON_KEY` = your Supabase anon / publishable key

Save changes and trigger a new deploy. Keep the existing build command `npm install && npm run build` and publish directory `dist`.

## 3. Use the admin area
- Public website: `https://xi-architecture-portfolio.onrender.com`
- Admin login: `https://xi-architecture-portfolio.onrender.com/admin`

Sign in using the account created in Supabase. Add a project, choose one of the three categories, upload a cover image and optional gallery images, then choose whether to publish it.

## 4. Run locally
Create `.env.local` in the project root:
```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_OR_PUBLISHABLE_KEY
```
Then:
```bash
npm install
npm run dev
```

## Security notes
- The browser only uses the anon / publishable key. Do not expose a Supabase `service_role` key.
- Database row-level security restricts content changes to UUIDs listed in `admin_users`.
- The image bucket is public for portfolio display; upload, update and delete require admin privileges.
- This is a first admin CMS version. Add a second admin by inserting their Auth user UUID into `public.admin_users`.

## Customization still needed
Replace the placeholder contact email `hello@example.com` in `src/main.jsx` with your preferred public contact email. Replace the sample projects with your actual work once the database is connected.

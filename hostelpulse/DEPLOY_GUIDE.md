# Deploying Boys Hostel 1 (Shared & Persistent)

## 1. Set Up Supabase (Free Postgres + Photo Storage + Realtime)
1. Go to [supabase.com](https://supabase.com) and create a new free project (e.g. `boys-hostel-1`).
2. Open **SQL Editor** in your Supabase dashboard, paste the contents of `supabase/schema.sql`, and click **Run**.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon public key** (`VITE_SUPABASE_ANON_KEY`)

## 2. Test Locally with Cloud Persistence
Create a `.env` file in `hostelpulse/` (or copy `.env.example`):
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```
Then run:
```powershell
npm run dev
```

## 3. Deploy Online (Vercel / Netlify)
1. Push the `hostelpulse` folder to GitHub (or drag-and-drop / connect via Vercel).
2. In **Vercel** or **Netlify** project settings, add the two environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Build command: `npm run build` | Output directory: `dist`
4. Share the deployed URL + hostel access code (`hostel2024`, changeable in `src/components/AccessGate.jsx`) with your hostel!

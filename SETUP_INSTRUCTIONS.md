# Syrma SGS Equipment Management System — Setup Guide

This update connects your Equipment Tracker to real Supabase Authentication
with a lamp-themed login page, and locks the database down so only people
you approve can sign in. Follow these steps in order.

## 1. Files in this project

| File | Purpose |
|---|---|
| `login.html` | The lamp-themed sign-in page. This is the page people see first. |
| `login.css` | Styling + animations for the lamp page. |
| `login.js` | Lamp pull interaction + calls Supabase to sign the user in. |
| `auth.js` | Shared Supabase connection + session helpers used by both `login.js` and `app.js`. **Only one file contains your Supabase URL/key.** |
| `index.html` | The Equipment Tracker app itself (unchanged except the login card, the "User Hub Admin" tab, and the "Setup Supabase SQL" button have been removed). |
| `app.js` | Equipment Tracker logic (equipment CRUD, document upload, dashboards, exports). |
| `schema.sql` | Run this once in Supabase to create the `equipment` table, the `documents` storage bucket, and the security (RLS) policies. |

There is no separate `style.css` — the original project intentionally inlines
all custom CSS inside `index.html` so the site stays a simple static
file with no build step. That part has been left exactly as it was.

## 2. Run the SQL schema in Supabase

1. Open your project at <https://supabase.com/dashboard>.
2. Go to **SQL Editor** → **New query**.
3. Open `schema.sql` from this folder, copy all of it, paste it in, and click **Run**.
4. You should see "Success. No rows returned."

This creates the `equipment` table (same structure as before) and the
`documents` storage bucket, and sets up Row Level Security so that **only
signed-in users** can read or write equipment records or upload/delete
documents. The old `app_users` table (which stored plaintext passwords) is
no longer used — real accounts now live in Supabase Authentication instead.
The script leaves a commented-out line if you want to delete that old table
later.

## 3. Create your team's login accounts

Real login no longer uses a hardcoded password or a custom table — it uses
Supabase Authentication directly.

1. In the Supabase Dashboard, go to **Authentication** → **Users**.
2. Click **Add user** → **Create new user**.
3. Enter the person's email and a password (minimum 6 characters).
4. Leave "Auto Confirm User" turned on so they can log in immediately.
5. Repeat for everyone who should have access.

To remove someone's access later, delete or disable their user from this
same screen — no app code changes needed.

There is no self-registration, no "Admin Sign Up," and no in-app user
management screen. Every account is added and removed directly in Supabase,
exactly as you asked.

## 4. Test it locally before deploying (optional but recommended)

From this folder, run any simple static server, for example:

```bash
npx serve .
```

Then open the printed local URL. You should land on the lamp page. Pull the
cord, sign in with an account you created in step 3, and you should be
redirected into the Equipment Tracker. Try:

- Adding a piece of equipment — it should appear immediately and persist
  after a refresh.
- Uploading a PDF/JPG/PNG document on the form — it should appear as a chip,
  and you should be able to open/view it from the asset's detail view after
  saving.
- Clicking the sign-out icon in the top-right of the header — you should be
  returned to the lamp login page, and refreshing `index.html` directly
  (without signing back in) should also send you back to the login page.

## 5. Deploy to GitHub Pages

1. Create a new GitHub repository (or use an existing one).
2. Upload all the files listed in the table above to the **root** of the
   repository (`login.html`, `login.css`, `login.js`, `auth.js`,
   `index.html`, `app.js`, plus `schema.sql`/this guide for your own
   records — those two aren't required for the site to run).
3. In the repository, go to **Settings** → **Pages**.
4. Under **Source**, choose **Deploy from a branch**, pick your main branch
   and the `/ (root)` folder, then **Save**.
5. GitHub will give you a URL like
   `https://your-username.github.io/your-repo/`. Open it — you should land
   on the lamp login page.

No build step, no environment variables to configure — the Supabase URL and
publishable key are already set inside `auth.js`.

## 6. What's different from before

- A real **lamp-themed login page** (`login.html`) replaces the old in-app
  login/register card.
- Authentication is **real Supabase Authentication** — only accounts you
  create in the Supabase Dashboard can sign in. There is no self-registration
  and no demo/bypass password anymore.
- The **"User Hub Admin"** tab and the in-app **"Setup Supabase SQL"** button
  (and the SQL it displayed) have been **removed from the interface**.
  Database setup now lives only in `schema.sql`, and user management lives
  only in the Supabase Dashboard.
- The **Sign Out** button in the header now actually signs you out and
  returns you to the lamp login page, and sessions persist across refreshes
  until you sign out.
- Equipment add/edit/delete and document upload/view continue to work
  exactly as before, against the same `equipment` table and `documents`
  storage bucket — they just now require you to be signed in, and your
  session must come from a real Supabase Auth account.

## Note on your API key

The "Publishable API Key" used in `auth.js` is meant to be used in client-side
code like this — it identifies your project but cannot bypass Row Level
Security. Anyone who can read your site's source code could already see it
before this update too. What protects your data is the RLS policies created
in `schema.sql`, which now require a valid Supabase Auth session for every
read/write — not the secrecy of this key.

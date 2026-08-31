# Fitness Tracker

Personal fitness tracker built with:

- HTML semántico
- CSS propio
- JavaScript vanilla
- Supabase Auth + PostgreSQL
- GitHub Pages

## Setup

1. Open `config.js`.
2. Paste your Supabase Publishable Key in `supabaseKey`.
3. Upload all files to the root of the GitHub repository.
4. Open the GitHub Pages URL.
5. Sign in with a user created from Supabase Authentication.

There is intentionally no public registration screen.

## Supabase

The database schema should already contain the tables, RLS policies and exercise catalogue.

Run `schedule-unique.sql` once in Supabase SQL Editor to prevent two scheduled workouts on the same date.

## Important

Never put a Supabase Secret/Service Role key in this project. The browser must use only the Publishable Key, with RLS enabled.

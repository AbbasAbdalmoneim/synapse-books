-- Add role column to users table
-- Run this in the Supabase SQL Editor

-- 1. Add the role column with default 'user'
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user';

-- 2. Add a CHECK constraint to only allow 'user' or 'admin'
ALTER TABLE public.users
ADD CONSTRAINT users_role_check CHECK (role IN ('user', 'admin'));

-- 3. To make yourself an admin, run this with your email:
-- UPDATE public.users SET role = 'admin' WHERE email = 'your-email@example.com';

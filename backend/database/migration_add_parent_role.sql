-- Migration: Allow 'parent' role in users table
-- Run this in your Supabase SQL Editor: https://app.supabase.com/project/evmvruqclyhfeuycuezi/sql

ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('admin', 'learner', 'parent'));

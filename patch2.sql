-- Run in Supabase SQL Editor (adds the small subtitle field to products)
alter table products add column if not exists subtitle text;

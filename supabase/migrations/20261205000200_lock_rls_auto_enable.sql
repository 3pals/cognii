-- Supabase's "Enable RLS on new tables automatically" option adds public.rls_auto_enable(),
-- a SECURITY DEFINER event-trigger function the public API could call. The app never needs it.
-- (Event triggers don't check EXECUTE, so automatic RLS keeps working.)
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;

drop policy if exists "admins delete profiles" on public.vendor_profiles;
create policy "admins delete profiles" on public.vendor_profiles
  for delete to authenticated
  using (public.is_admin());

create or replace function public.delete_vendor_profile(p_demo_key integer)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized';
  end if;

  delete from public.vendor_profiles
  where demo_key = p_demo_key;

  if not found then
    raise exception 'vendor profile not found';
  end if;
end;
$$;

revoke all on function public.delete_vendor_profile(integer) from public;
grant execute on function public.delete_vendor_profile(integer) to authenticated;

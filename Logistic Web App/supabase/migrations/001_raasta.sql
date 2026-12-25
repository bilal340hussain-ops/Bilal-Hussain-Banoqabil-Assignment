create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_id text not null unique,
  customer_id uuid not null references public.profiles(id),
  sender_name text not null,
  sender_phone text not null,
  origin_city text not null,
  sender_address text not null,
  receiver_name text not null,
  receiver_phone text not null,
  destination_city text not null,
  receiver_address text not null,
  category text not null check (category in ('Documents','Clothing','Electronics','Fragile','Other')),
  weight_kg numeric(6,2) not null check (weight_kg > 0 and weight_kg <= 30),
  service_type text not null check (service_type in ('standard','express')),
  declared_value numeric(12,2) not null default 0 check (declared_value >= 0),
  cod_amount numeric(12,2) not null default 0 check (cod_amount >= 0),
  base_fee numeric(12,2) not null,
  weight_fee numeric(12,2) not null,
  cod_fee numeric(12,2) not null,
  total_shipping_charge numeric(12,2) not null,
  status text not null default 'Pending' check (status in ('Pending','Picked Up','In Transit','Out for Delivery','Delivered','Delivery Failed','Rescheduled','Returned to Sender','Cancelled')),
  pickup_date date,
  delivery_instructions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shipment_events (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  status text not null,
  note text not null,
  visibility text not null default 'public' check (visibility in ('public','internal')),
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.delivery_attempts (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  outcome text not null check (outcome in ('Recipient Unavailable','Address Issue','Recipient Requested Reschedule','Other')),
  reason text not null,
  attempt_at timestamptz not null default now(),
  created_by uuid references public.profiles(id),
  public_summary text not null
);

create table if not exists public.delivery_change_requests (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  customer_id uuid not null default auth.uid() references public.profiles(id),
  preferred_date date not null,
  time_window text not null check (time_window in ('Morning','Afternoon','Evening')),
  note text not null default '',
  status text not null default 'Pending Review' check (status in ('Pending Review','Approved','Rejected')),
  admin_response text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique default ('RST-TKT-' || substring(replace(gen_random_uuid()::text,'-',''),1,8)),
  shipment_id uuid references public.shipments(id) on delete set null,
  customer_id uuid not null default auth.uid() references public.profiles(id),
  category text not null check (category in ('Delay','Damaged Parcel','Missing Parcel','Incorrect Status','COD/Payment','Other')),
  description text not null,
  status text not null default 'Open' check (status in ('Open','In Review','Resolved','Rejected')),
  admin_response text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cod_ledger (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null unique references public.shipments(id) on delete cascade,
  seller_id uuid not null references public.profiles(id),
  expected_amount numeric(12,2) not null check (expected_amount >= 0),
  collected_amount numeric(12,2) not null default 0 check (collected_amount >= 0),
  collection_status text not null default 'Pending' check (collection_status in ('Pending','Collected','Not Applicable')),
  settlement_status text not null default 'Pending' check (settlement_status in ('Pending','Processing','Settled','Not Applicable')),
  settlement_reference text,
  settled_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_shipments_customer on public.shipments(customer_id);
create index if not exists idx_shipments_status on public.shipments(status);
create index if not exists idx_events_shipment on public.shipment_events(shipment_id);
create index if not exists idx_tickets_customer on public.support_tickets(customer_id);
create index if not exists idx_requests_shipment on public.delivery_change_requests(shipment_id);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public, pg_temp
as $$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$ begin
  insert into public.profiles(id,full_name,phone,role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.raw_user_meta_data->>'phone',''), 'customer')
  on conflict (id) do update set full_name=excluded.full_name, phone=excluded.phone;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;

create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = public, pg_temp
as $$ begin
  if auth.uid() is not null and old.role is distinct from new.role then
    raise exception 'Role changes require secure admin provisioning';
  end if;
  return new;
end; $$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists protect_profile_role on public.profiles;
create trigger protect_profile_role before update on public.profiles for each row execute function public.prevent_profile_role_change();
drop trigger if exists set_shipments_updated_at on public.shipments;
create trigger set_shipments_updated_at before update on public.shipments for each row execute function public.set_updated_at();

create or replace function public.create_shipment(payload jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp
as $$
declare
  v_customer uuid;
  v_tracking text;
  v_base numeric;
  v_weight_fee numeric;
  v_cod_fee numeric;
  v_total numeric;
  v_weight numeric;
  v_cod numeric;
  v_declared numeric;
  v_service text;
  v_shipment public.shipments;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  v_customer := coalesce((payload->>'customer_id')::uuid, auth.uid());
  if v_customer <> auth.uid() and not public.is_admin() then raise exception 'Not authorized'; end if;
  v_weight := (payload->>'weight_kg')::numeric;
  v_cod := coalesce((payload->>'cod_amount')::numeric,0);
  v_declared := coalesce((payload->>'declared_value')::numeric,0);
  v_service := payload->>'service_type';
  if coalesce(trim(payload->>'sender_name'),'')='' or coalesce(trim(payload->>'sender_phone'),'')='' or coalesce(trim(payload->>'origin_city'),'')='' or coalesce(trim(payload->>'sender_address'),'')='' or coalesce(trim(payload->>'receiver_name'),'')='' or coalesce(trim(payload->>'receiver_phone'),'')='' or coalesce(trim(payload->>'destination_city'),'')='' or coalesce(trim(payload->>'receiver_address'),'')='' then
    raise exception 'Required booking fields cannot be blank';
  end if;
  if regexp_replace(payload->>'sender_phone','[- ]','','g') !~ '^03[0-9]{9}$' or regexp_replace(payload->>'receiver_phone','[- ]','','g') !~ '^03[0-9]{9}$' then
    raise exception 'Invalid Pakistan mobile number';
  end if;
  if v_weight <= 0 or v_weight > 30 then raise exception 'Weight must be between 0.1 and 30 kg'; end if;
  if v_cod < 0 then raise exception 'COD amount cannot be negative'; end if;
  if v_declared < 0 then raise exception 'Declared value cannot be negative'; end if;
  if v_service not in ('standard','express') then raise exception 'Invalid service type'; end if;
  v_base := case when v_service='express' then 350 else 200 end;
  v_weight_fee := greatest(0, ceil(v_weight - 1)) * 50;
  v_cod_fee := case when v_cod > 0 then 30 else 0 end;
  v_total := v_base + v_weight_fee + v_cod_fee;
  loop
    v_tracking := 'RST-' || lpad(floor(random()*1000000)::text,6,'0');
    exit when not exists(select 1 from public.shipments where tracking_id=v_tracking);
  end loop;
  insert into public.shipments(tracking_id,customer_id,sender_name,sender_phone,origin_city,sender_address,receiver_name,receiver_phone,destination_city,receiver_address,category,weight_kg,service_type,declared_value,cod_amount,base_fee,weight_fee,cod_fee,total_shipping_charge,pickup_date,delivery_instructions)
  values(v_tracking,v_customer,payload->>'sender_name',regexp_replace(payload->>'sender_phone','[- ]','','g'),payload->>'origin_city',payload->>'sender_address',payload->>'receiver_name',regexp_replace(payload->>'receiver_phone','[- ]','','g'),payload->>'destination_city',payload->>'receiver_address',payload->>'category',v_weight,v_service,v_declared,v_cod,v_base,v_weight_fee,v_cod_fee,v_total,nullif(payload->>'pickup_date','')::date,payload->>'delivery_instructions')
  returning * into v_shipment;
  insert into public.shipment_events(shipment_id,status,note,visibility,created_by) values(v_shipment.id,'Pending','Shipment booking created.','public',auth.uid());
  if v_cod > 0 then insert into public.cod_ledger(shipment_id,seller_id,expected_amount) values(v_shipment.id,v_customer,v_cod); end if;
  return to_jsonb(v_shipment);
end; $$;

create or replace function public.admin_update_status(shipment_id_input uuid,status_input text,note_input text,failed_reason_input text default null)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$ declare v_current text; begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  if status_input not in ('Pending','Picked Up','In Transit','Out for Delivery','Delivered','Delivery Failed','Rescheduled','Returned to Sender','Cancelled') then raise exception 'Invalid status'; end if;
  if trim(note_input)='' then raise exception 'Status note is required'; end if;
  if status_input='Delivery Failed' and coalesce(trim(failed_reason_input),'')='' then raise exception 'Failed attempt reason is required'; end if;
  select status into v_current from public.shipments where id=shipment_id_input;
  if v_current is null then raise exception 'Shipment not found'; end if;
  if v_current in ('Delivered','Cancelled','Returned to Sender') then raise exception 'Terminal shipment status cannot be changed'; end if;
  if status_input='Picked Up' and v_current!='Pending' then raise exception 'Invalid status transition'; end if;
  if status_input='In Transit' and v_current!='Picked Up' then raise exception 'Invalid status transition'; end if;
  if status_input='Out for Delivery' and v_current not in ('In Transit','Delivery Failed','Rescheduled') then raise exception 'Invalid status transition'; end if;
  if status_input='Delivered' and v_current not in ('Out for Delivery','Delivery Failed','Rescheduled') then raise exception 'Invalid status transition'; end if;
  if status_input='Cancelled' and v_current!='Pending' then raise exception 'Only Pending shipments can be cancelled'; end if;
  if status_input='Returned to Sender' and v_current not in ('Delivery Failed','Out for Delivery') then raise exception 'Invalid status transition'; end if;
  if status_input='Pending' then raise exception 'Pending is the initial status'; end if;
  update public.shipments set status=status_input,updated_at=now() where id=shipment_id_input;
  if not found then raise exception 'Shipment not found'; end if;
  insert into public.shipment_events(shipment_id,status,note,visibility,created_by)
  values(shipment_id_input,status_input,case when failed_reason_input is not null then note_input || ' Failed reason: ' || failed_reason_input else note_input end,'public',auth.uid());
end; $$;

create or replace function public.cancel_own_shipment(shipment_id_input uuid)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$ begin
  update public.shipments set status='Cancelled',updated_at=now()
  where id=shipment_id_input and customer_id=auth.uid() and status='Pending';
  if not found then raise exception 'Only your Pending shipment can be cancelled'; end if;
  insert into public.shipment_events(shipment_id,status,note,visibility,created_by)
  values(shipment_id_input,'Cancelled','Cancelled by customer.','public',auth.uid());
end; $$;

create or replace function public.admin_delete_shipment(shipment_id_input uuid)
returns void language plpgsql security definer set search_path = public, pg_temp
as $$ begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  delete from public.shipments where id=shipment_id_input;
  if not found then raise exception 'Shipment not found'; end if;
end; $$;

create or replace function public.public_track(tracking_id_input text)
returns table(tracking_id text,status text,origin_city text,destination_city text,service_type text,created_at timestamptz,events jsonb)
language sql stable security definer set search_path = public, pg_temp
as $$ select s.tracking_id,s.status,s.origin_city,s.destination_city,s.service_type,s.created_at,
  coalesce((select jsonb_agg(jsonb_build_object('status',e.status,'note',e.note,'created_at',e.created_at) order by e.created_at)
  from public.shipment_events e where e.shipment_id=s.id and e.visibility='public'),'[]'::jsonb)
  from public.shipments s where s.tracking_id=upper(tracking_id_input); $$;

revoke all on function public.public_track(text) from public;
grant execute on function public.public_track(text) to anon, authenticated;
revoke all on function public.create_shipment(jsonb) from public;
grant execute on function public.create_shipment(jsonb) to authenticated;
revoke all on function public.admin_update_status(uuid,text,text,text) from public;
grant execute on function public.admin_update_status(uuid,text,text,text) to authenticated;
revoke all on function public.cancel_own_shipment(uuid) from public;
grant execute on function public.cancel_own_shipment(uuid) to authenticated;
revoke all on function public.admin_delete_shipment(uuid) from public;
grant execute on function public.admin_delete_shipment(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.shipments enable row level security;
alter table public.shipment_events enable row level security;
alter table public.delivery_attempts enable row level security;
alter table public.delivery_change_requests enable row level security;
alter table public.support_tickets enable row level security;
alter table public.cod_ledger enable row level security;

create policy profiles_self_select on public.profiles for select using (id=auth.uid() or public.is_admin());
create policy profiles_self_update on public.profiles for update using (id=auth.uid()) with check (id=auth.uid());
create policy shipments_select on public.shipments for select using (customer_id=auth.uid() or public.is_admin());
create policy events_select on public.shipment_events for select using (
  public.is_admin() or
  (visibility='public' and exists(select 1 from public.shipments s where s.id=shipment_id and s.customer_id=auth.uid()))
);
create policy attempts_admin on public.delivery_attempts for all using (public.is_admin()) with check (public.is_admin());
create policy requests_customer_select on public.delivery_change_requests for select using (customer_id=auth.uid());
create policy requests_customer_insert on public.delivery_change_requests for insert with check (customer_id=auth.uid());
create policy requests_admin_all on public.delivery_change_requests for all using (public.is_admin()) with check (public.is_admin());
create policy tickets_customer_select on public.support_tickets for select using (customer_id=auth.uid());
create policy tickets_customer_insert on public.support_tickets for insert with check (customer_id=auth.uid());
create policy tickets_admin_all on public.support_tickets for all using (public.is_admin()) with check (public.is_admin());
create policy cod_select on public.cod_ledger for select using (seller_id=auth.uid() or public.is_admin());

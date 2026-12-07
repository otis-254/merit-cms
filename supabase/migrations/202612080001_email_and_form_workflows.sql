-- Email inbox/outbox, attachments, and automatic quote acknowledgement.
-- Apply with: supabase db push

create table if not exists public.email_threads (
  id uuid primary key default gen_random_uuid(),
  customer_email text not null,
  subject text not null,
  status text not null default 'open' check (status in ('open','closed','queued')),
  source text not null default 'admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.email_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.email_threads(id) on delete cascade,
  direction text not null check (direction in ('inbound','outbound')),
  sender_email text not null,
  recipient_email text not null,
  subject text not null,
  body text not null,
  status text not null default 'queued' check (status in ('queued','sent','failed')),
  provider_id text,
  error_message text,
  sent_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.email_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.email_messages(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text not null check (mime_type in ('application/pdf','image/jpeg','image/png','image/webp')),
  byte_size bigint not null check (byte_size > 0 and byte_size <= 10485760),
  created_at timestamptz not null default now()
);

create table if not exists public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.email_messages(id) on delete cascade,
  kind text not null default 'manual' check (kind in ('manual','quote_acknowledgement')),
  attempts integer not null default 0,
  available_at timestamptz not null default now(),
  locked_at timestamptz,
  completed_at timestamptz,
  last_error text,
  created_at timestamptz not null default now()
);

create index if not exists email_threads_customer_email_idx on public.email_threads(customer_email);
create index if not exists email_messages_thread_created_idx on public.email_messages(thread_id, created_at desc);
create index if not exists email_outbox_pending_idx on public.email_outbox(completed_at, available_at);

alter table public.email_threads enable row level security;
alter table public.email_messages enable row level security;
alter table public.email_attachments enable row level security;
alter table public.email_outbox enable row level security;

create or replace function public.email_is_active_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admin_profiles where user_id = auth.uid() and is_active = true); $$;

create policy "active admins can manage email threads" on public.email_threads for all using (public.email_is_active_admin()) with check (public.email_is_active_admin());
create policy "active admins can manage email messages" on public.email_messages for all using (public.email_is_active_admin()) with check (public.email_is_active_admin());
create policy "active admins can manage email attachments" on public.email_attachments for all using (public.email_is_active_admin()) with check (public.email_is_active_admin());
create policy "active admins can view email outbox" on public.email_outbox for select using (public.email_is_active_admin());

-- Queue a customer acknowledgement when a quotation is submitted.
create or replace function public.queue_quote_acknowledgement()
returns trigger language plpgsql security definer set search_path = public
as $$
declare thread_id uuid; message_id uuid;
begin
  if new.status <> 'submitted' then return new; end if;
  insert into public.email_threads(customer_email, subject, status, source)
  values (new.email, 'We received your quotation request', 'queued', 'quote_request') returning id into thread_id;
  insert into public.email_messages(thread_id, direction, sender_email, recipient_email, subject, body, status)
  values (thread_id, 'outbound', 'hello@meritgraphics.co.ke', new.email, 'We received your quotation request',
    'Thank you for contacting Merit Graphics. We have received your quotation request and will review it shortly.', 'queued') returning id into message_id;
  insert into public.email_outbox(message_id, kind) values (message_id, 'quote_acknowledgement');
  return new;
end; $$;

drop trigger if exists quote_request_acknowledgement on public.quote_requests;
create trigger quote_request_acknowledgement after insert on public.quote_requests for each row execute function public.queue_quote_acknowledgement();

insert into storage.buckets (id, name, public) values ('email-attachments', 'email-attachments', false) on conflict (id) do nothing;

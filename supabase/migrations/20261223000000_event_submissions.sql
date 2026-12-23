create table if not exists public.event_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 20 and 2000),
  category text not null check (char_length(category) between 1 and 80),
  venue text not null check (char_length(venue) between 1 and 120),
  address text not null check (char_length(address) between 1 and 250),
  starts_on date not null,
  ends_on date not null,
  organizer text check (organizer is null or char_length(organizer) <= 120),
  price_label text check (price_label is null or char_length(price_label) <= 120),
  source_url text not null check (char_length(source_url) <= 500),
  ticket_url text check (ticket_url is null or char_length(ticket_url) <= 500),
  status text not null default 'pending'
    check (status in ('pending', 'under-review', 'approved', 'rejected', 'published', 'cancelled')),
  created_at timestamptz not null default now(),
  constraint event_submissions_valid_dates check (ends_on >= starts_on)
);

alter table public.event_submissions enable row level security;
revoke all on public.event_submissions from anon, authenticated;
grant select, insert on public.event_submissions to authenticated;

create policy "Submitters can view their own event submissions"
  on public.event_submissions for select to authenticated
  using (auth.uid() = submitted_by);

create policy "Authenticated users can submit pending events"
  on public.event_submissions for insert to authenticated
  with check (auth.uid() = submitted_by and status = 'pending');

create index if not exists event_submissions_submitter_created_idx
  on public.event_submissions (submitted_by, created_at desc);

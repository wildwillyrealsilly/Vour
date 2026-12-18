-- Vour database tables. Paste this whole file into Supabase > SQL Editor > New query, then press Run.
-- Only the Vour server (using the service role key) reads and writes these tables.

create table if not exists public.tours (
  id text primary key,
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.visits (
  id text primary key,
  tour_id text not null references public.tours(id) on delete cascade,
  status text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);

create index if not exists visits_tour_created on public.visits (tour_id, created_at desc);
create index if not exists visits_created on public.visits (created_at desc);

-- Lock the tables down: no access from browsers, only from the server.
alter table public.tours enable row level security;
alter table public.visits enable row level security;

-- Starting tour (the 12010 N Grenoble Way demo). Edit it from the agent dashboard afterwards.
insert into public.tours (id, data) values ('grenoble', '{
  "id": "grenoble",
  "address": "12010 N Grenoble Way",
  "agentName": "Liana B.",
  "agentPhone": "",
  "brokerage": "Presidio Real Estate",
  "doorCode": "4812",
  "windowMinutes": 45,
  "active": false,
  "themeId": "original",
  "rules": {"requirePhoneVerification": true, "requirePhotoId": false, "approveEachVisitor": true, "alertOnStartAndCheckout": true},
  "steps": [
    {"type":"card","id":"c1","point":"Entryway","title":"Chandelier","icon":"chandelier","color":"#3B10F0","ink":"#FFFFFF","bg":"#F7C748","body":"Look up! That light fixture was imported from Italy. Take a close look, just don''t swing on it."},
    {"type":"card","id":"c2","point":"Entryway","title":"Smart Home","icon":"lock","color":"#EE9A4A","ink":"#FFFFFF","bg":"#F7C748","body":"Did you notice the screen by the door? The whole home runs on a top-of-the-line security system."},
    {"type":"card","id":"c3","point":"Living Room","title":"Natural Light","icon":"sun","color":"#F7C748","ink":"#000000","bg":"#8E1BEF","body":"Take a second and notice all of these big windows. Homes with lots of natural light can lift your mood."},
    {"type":"card","id":"c4","point":"Living Room","title":"Hardwood Floors","icon":"floor","color":"#2EF0F0","ink":"#000000","bg":"#8E1BEF","body":"These premium floors were installed less than a year ago."},
    {"type":"card","id":"c5","point":"Living Room","title":"Gas Fireplace","icon":"fire","color":"#F21BEA","ink":"#000000","bg":"#8E1BEF","body":"Chilly out? This gas fireplace turns on with the flip of a switch. No firewood needed."},
    {"type":"move","id":"m1","destination":"Upstairs","title":"Head upstairs","question":"Did you make it yet?","icon":"stairs","bg":"#58C9C9"},
    {"type":"prompt","id":"p1","title":"Take a moment and look at that view!","subtitle":"Could you imagine sharing this space with your loved ones?","bg":"#F7C748"}
  ]
}'::jsonb) on conflict (id) do nothing;

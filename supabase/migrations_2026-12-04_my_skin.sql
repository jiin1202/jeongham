-- "내 피부" 기록을 로그인하면 기기 사이에 이어서 쓰도록 클라우드에 저장한다.
--  fit_marks: 써 보니 나와 맞았는지(good) / 안 맞았는지(bad)
--  wishlist : 찜한 제품
--  scans    : 피부 스캔 추정값(사진은 저장하지 않는다)
-- Supabase SQL 편집기에 통째로 붙여 한 번만 실행한다. 여러 번 실행해도 안전하다.

create table if not exists fit_marks (
  user_id uuid not null references auth.users on delete cascade,
  product_id text not null,
  mark text not null check (mark in ('good', 'bad')),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists wishlist (
  user_id uuid not null references auth.users on delete cascade,
  product_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists scans (
  user_id uuid not null references auth.users on delete cascade,
  at date not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, at)
);

alter table fit_marks enable row level security;
alter table wishlist enable row level security;
alter table scans enable row level security;

drop policy if exists "own fit marks" on fit_marks;
drop policy if exists "own wishlist" on wishlist;
drop policy if exists "own scans" on scans;
create policy "own fit marks" on fit_marks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own wishlist" on wishlist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own scans" on scans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 새 프로젝트는 권한이 자동으로 붙지 않는다
grant select, insert, update, delete on fit_marks, wishlist, scans to authenticated;
grant all on fit_marks, wishlist, scans to service_role;

-- ── 프로필(닉네임·한 줄 고민·나이·피부 타입·걱정·프로필 사진) ──
-- 기존 profiles 표에 칸을 더한다. 프로필 사진은 256px로 줄인 작은 이미지(글자 형태)로 저장한다.
alter table profiles add column if not exists bio text;
alter table profiles add column if not exists age text;
alter table profiles add column if not exists skin_type text;
alter table profiles add column if not exists worries text[];
alter table profiles add column if not exists avatar text;
alter table profiles add column if not exists updated_at timestamptz default now();
grant select, insert, update, delete on profiles to authenticated;

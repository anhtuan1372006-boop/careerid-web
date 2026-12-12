begin;
create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create table public.profiles(
 user_id uuid primary key references auth.users(id) on delete cascade,
 portfolio jsonb not null check(jsonb_typeof(portfolio->'entries')='array' and octet_length(portfolio::text)<=16777216),
 updated_at timestamptz default now(), delete_at timestamptz
);
create table public.share_links(
 slug uuid primary key default gen_random_uuid(),
 owner uuid not null references public.profiles on delete cascade,
 items jsonb not null, pin_hash text, expires_at timestamptz not null, revoked_at timestamptz,
 views int default 0, failed int default 0, locked_until timestamptz
);
create table public.verification_requests(
 token uuid primary key default gen_random_uuid(),
 owner uuid not null references public.profiles on delete cascade,
 recipient text not null, verifier text not null, item jsonb not null,
 created_at timestamptz default now(),expires_at timestamptz default now()+interval '14 days',
 decision text, note text, responded_at timestamptz, revoked_at timestamptz
);
create table public.reports(
 id uuid primary key default gen_random_uuid(),
 slug uuid not null references public.share_links on delete cascade,
 reason text not null, detail text, created_at timestamptz default now(), status text default 'open'
);
alter table public.profiles enable row level security;
alter table public.share_links enable row level security;
alter table public.verification_requests enable row level security;
alter table public.reports enable row level security;
revoke all on public.profiles,public.share_links,public.verification_requests,public.reports from public,anon,authenticated;
grant select,insert(user_id,portfolio),update(user_id,portfolio) on public.profiles to authenticated;
grant select(slug,expires_at,views,revoked_at),update(revoked_at) on public.share_links to authenticated;
grant select(token,item,recipient,verifier,decision,note,responded_at,expires_at,revoked_at) on public.verification_requests to authenticated;
create policy owner_profile on public.profiles for all to authenticated using(user_id=auth.uid() and delete_at is null) with check(user_id=auth.uid() and delete_at is null);
create policy owner_links on public.share_links for select to authenticated using(owner=auth.uid());
create policy revoke_link on public.share_links for update to authenticated using(owner=auth.uid() and revoked_at is null) with check(owner=auth.uid() and revoked_at is not null);
create policy owner_requests on public.verification_requests for select to authenticated using(owner=auth.uid());
create index shares_owner on public.share_links(owner);
create index requests_owner on public.verification_requests(owner);
create index reports_link on public.reports(slug);

create function public.save_portfolio(content jsonb,expected timestamptz) returns timestamptz
language plpgsql security invoker set search_path='' as $$
declare stamp timestamptz;
begin
 if expected is null then
  insert into public.profiles(user_id,portfolio) values(auth.uid(),content)
  on conflict(user_id) do nothing returning updated_at into stamp;
 else
  update public.profiles set portfolio=content where user_id=auth.uid() and updated_at=expected returning updated_at into stamp;
 end if;
 if stamp is null then raise exception 'Hồ sơ đã thay đổi. Sao chép phần vừa sửa rồi tải lại trang.'; end if;
 return stamp;
end;$$;
create function public.cancel_invite(id uuid) returns void language sql security definer set search_path='' as $$
 update public.verification_requests set revoked_at=now() where token=$1 and owner=auth.uid() and revoked_at is null;
$$;
revoke execute on function public.save_portfolio(jsonb,timestamptz),public.cancel_invite(uuid) from public, anon;
grant execute on function public.save_portfolio(jsonb,timestamptz),public.cancel_invite(uuid) to authenticated;

create function public.clean_item(e jsonb,with_url boolean) returns jsonb
language sql immutable set search_path='' as $$
 select jsonb_build_object('id',e->>'id','title',e->>'title','org',e->>'org','role',e->>'role',
   'start',e->>'start','end',e->>'end','work',e->>'work','result',e->>'result',
   'skills',e->>'skills','url',case when with_url then e->>'url' else '' end);
$$;
create function public.invalidate_edits() returns trigger language plpgsql security definer set search_path='' as $$
begin
 new.updated_at:=now();
 update public.verification_requests r set revoked_at=now()
 where r.owner=new.user_id and r.revoked_at is null and not exists (
 select 1 from jsonb_array_elements(new.portfolio->'entries') e where public.clean_item(e,true)=r.item and e->>'draft'='false');
 update public.share_links l set revoked_at=now()
 where l.owner=new.user_id and l.revoked_at is null and exists (
 select 1 from jsonb_array_elements(l.items) m where not exists (
 select 1 from jsonb_array_elements(new.portfolio->'entries') e
 where public.clean_item(e,coalesce(m->>'url','')<>'')=m and e->>'draft'='false'));
 return new;
end;$$;
create trigger entries_changed before update of portfolio on public.profiles
for each row execute function public.invalidate_edits();

create function public.make_share(items jsonb,days int,code text) returns uuid
language plpgsql security definer set search_path='' as $$
declare content jsonb; result uuid;
begin
 if days not between 1 and 365 or (code<>'' and code !~ '^[0-9]{4,12}$') then raise exception 'Hạn 1–365 ngày. PIN gồm 4–12 chữ số.'; end if;
 perform 1 from public.profiles where user_id=auth.uid() and delete_at is null for update;
 if jsonb_array_length(items)>100 then raise exception 'Tối đa 100 mục mỗi liên kết.'; end if;
 select jsonb_agg(public.clean_item(e,coalesce(requested->>'url','')<>''))
 into content from public.profiles p cross join lateral jsonb_array_elements(p.portfolio->'entries') e
 join jsonb_array_elements(items) requested on requested->>'id'=e->>'id'
 where p.user_id=auth.uid() and p.delete_at is null and e->>'draft'='false';
 if content is null then raise exception 'Chưa có mục đủ điều kiện.';end if;
 insert into public.share_links(owner,items,expires_at,pin_hash) values(auth.uid(),content,
   now()+make_interval(days=>days),case when code<>'' then extensions.crypt(code,extensions.gen_salt('bf',10)) end)
 returning slug into result;
 return result;
end;$$;
create function public.read_share(token uuid,code text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare rowdata public.share_links; display_name text; output jsonb;
begin
 select * into rowdata from public.share_links where slug=token and revoked_at is null and expires_at>now() for update;
 if not found then return null;end if;
 if rowdata.pin_hash is not null then
   if rowdata.locked_until>now() or coalesce(code,'')='' then return '{"pin":true}';end if;
   if extensions.crypt(code,rowdata.pin_hash)<>rowdata.pin_hash then
     update public.share_links set failed=(failed+1)%5,locked_until=case when failed>=4 then now()+interval '15 minutes' end where slug=token;
     return '{"pin":true}';
   end if;
 end if;
 select portfolio->'profile'->>'name' into display_name from public.profiles where user_id=rowdata.owner and delete_at is null;
 if not found then return null;end if;
 select jsonb_agg(m||jsonb_build_object('verified',exists(
   select 1 from public.verification_requests r where r.owner=rowdata.owner and r.revoked_at is null
   and r.decision='Xác nhận đúng' and (r.item-'url')=(m-'url')
 ))) into output from jsonb_array_elements(rowdata.items) m;
 update public.share_links set views=views+1,failed=0 where slug=token;
 return jsonb_build_object('name',display_name,'items',output);
end;$$;
create function public.make_invite(item jsonb,recipient text,verifier text) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid; content jsonb;
begin
 if lower(trim(recipient))=lower(auth.jwt()->>'email') or trim(recipient)='' then raise exception 'Cần email người xác nhận độc lập.';end if;
 perform 1 from public.profiles where user_id=auth.uid() and delete_at is null for update;
 if (select count(*) from public.verification_requests where owner=auth.uid() and decision is null and revoked_at is null and expires_at>now())>=20 then raise exception 'Đã đủ 20 lời mời đang chờ.';end if;
 select public.clean_item(e,true) into content from public.profiles p cross join lateral jsonb_array_elements(p.portfolio->'entries') e
 where p.user_id=auth.uid() and p.delete_at is null and e->>'id'=item->>'id' and e->>'draft'='false';
 if content is null then raise exception 'Hãy hoàn tất mục trước khi mời.';end if;
 insert into public.verification_requests(owner,item,recipient,verifier)values(auth.uid(),content,lower(trim(recipient)),verifier) returning token into result;
 return result;
end;$$;
create function public.view_invite(token uuid) returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('name',p.portfolio->'profile'->>'name','items',jsonb_build_array(r.item))
 from public.verification_requests r join public.profiles p on p.user_id=r.owner
 where r.token=$1 and p.delete_at is null and r.recipient=lower(auth.jwt()->>'email') and r.owner<>auth.uid()
 and r.revoked_at is null and (r.expires_at>now() or r.decision is not null);
$$;
create function public.answer_invite(token uuid,decision text,note text) returns void language plpgsql security definer set search_path='' as $$
begin
 if $2 is null or $2 not in ('Xác nhận đúng','Xác nhận một phần','Không xác nhận','Thu hồi') or ($2='Xác nhận một phần' and coalesce(trim($3),'')='') then raise exception 'Kiểm tra phản hồi và nhận xét.';end if;
 update public.verification_requests r set decision=$2,note=$3,responded_at=now(),revoked_at=case when $2='Thu hồi' then now() end
 where r.token=$1 and r.recipient=lower(auth.jwt()->>'email') and r.owner<>auth.uid() and r.revoked_at is null
 and ((r.expires_at>now() and r.decision is null) or $2='Thu hồi');
 if not found then raise exception 'Lời mời không còn hiệu lực.';end if;
end;$$;
create function public.report_share(token uuid,reason text,detail text) returns void language sql security definer set search_path='' as $$
 insert into public.reports(slug,reason,detail) select slug,left($2,250),left($3,2000) from public.share_links
 where slug=$1 and revoked_at is null and expires_at>now();
$$;
create function public.request_deletion() returns void language plpgsql security definer set search_path='' as $$
begin
 update public.profiles set delete_at=now()+interval '30 days' where user_id=auth.uid() and delete_at is null;
 update public.share_links set revoked_at=now() where owner=auth.uid();
 update public.verification_requests set revoked_at=now() where owner=auth.uid();
end;$$;
revoke execute on function public.make_share(jsonb,int,text), public.make_invite(jsonb,text,text),public.view_invite(uuid),public.answer_invite(uuid,text,text),public.request_deletion() from public, anon;
grant execute on function public.make_share(jsonb,int,text), public.make_invite(jsonb,text,text),public.view_invite(uuid),public.answer_invite(uuid,text,text),public.request_deletion() to authenticated;
grant execute on function public.read_share(uuid,text),public.report_share(uuid,text,text) to authenticated,anon;
create table public.staff(
 user_id uuid primary key references auth.users on delete cascade,
 role text not null check(role in ('admin','moderator','partner','expert')), organization text not null
);
create table public.audit_logs(
 id bigint generated always as identity primary key, actor uuid, action text, target text,
 at_time timestamptz default clock_timestamp(), previous_hash text, event_hash text
);
create table public.credentials(
 code uuid primary key default gen_random_uuid(),issuer uuid references auth.users on delete set null,
 recipient text not null,organization text not null,title text not null,award text not null,
 issued_at timestamptz default now(),status text default 'sent',claimed_by uuid references auth.users on delete set null
);
alter table public.staff enable row level security;
alter table public.audit_logs enable row level security;
alter table public.credentials enable row level security;
revoke all on public.staff, public.audit_logs, public.credentials from public, anon, authenticated;
grant select on public.staff,public.credentials to authenticated;
create policy own_staff on public.staff for select to authenticated using(user_id=auth.uid());
create policy certificates on public.credentials for select to authenticated using(
  issuer=auth.uid() or (recipient=lower(auth.jwt()->>'email') and (claimed_by is null or claimed_by=auth.uid()))
);
create function public.staff_action(operation text,details jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare member public.staff; prior text; result jsonb; target text; stamp timestamptz;
begin
 select * into member from public.staff where user_id=auth.uid();
 if not found or (auth.jwt()->>'aal') is distinct from 'aal2' then raise exception 'Cần tài khoản được cấp quyền và xác thực hai lớp.';end if;
 target:=coalesce(details->>'id','');
 if operation='queue' and member.role in ('admin','moderator') then
  select jsonb_build_object('profiles',(select count(*) from public.profiles where delete_at is null),
  'shares',(select count(*) from public.share_links where revoked_at is null and expires_at>now()),
  'reports',coalesce((select jsonb_agg(to_jsonb(r)) from public.reports r where status='open'),'[]'::jsonb)) into result;
 elsif operation='audit' and member.role='admin' then
  select jsonb_agg(to_jsonb(r)) into result from (select * from public.audit_logs order by id desc limit 50) r;
 elsif operation in ('resolve','dismiss') and member.role in ('admin','moderator') then
  if length(trim(coalesce(details->>'reason','')))<4 then raise exception 'Ghi lý do xử lý.';end if;
  if operation='resolve' then
    update public.share_links set revoked_at=now() where slug=(select slug from public.reports where id=target::uuid and status='open');
  end if;
  update public.reports set status=operation where id=target::uuid and status='open';
  if not found then raise exception 'Báo cáo đã xử lý.';end if;
  target:=target||' '||left(details->>'reason',500);
 elsif operation='issue' and member.role='partner' then
  if jsonb_array_length(details->'rows') not between 1 and 200 then raise exception 'Mỗi lượt từ 1 đến 200 dòng.';end if;
  if exists(select from jsonb_array_elements(details->'rows') row where coalesce(row->>'email','') not like '%@%.%' or coalesce(row->>'title','')='' or coalesce(row->>'award','')='') then raise exception 'Thiếu email, chương trình hoặc kết quả.';end if;
  insert into public.credentials(issuer,recipient,organization,title,award)
  select auth.uid(),lower(trim(row->>'email')),member.organization,row->>'title',row->>'award'
  from jsonb_array_elements(details->'rows') row;
  target:=jsonb_array_length(details->'rows')::text;
 elsif operation='revoke' and member.role='partner' then
  update public.credentials set status='revoked' where code=target::uuid and issuer=auth.uid();
  if not found then raise exception 'Không tìm thấy chứng nhận.';end if;
 else raise exception 'Không có quyền thực hiện.';end if;
 perform pg_advisory_xact_lock(374681);
 select event_hash into prior from public.audit_logs order by id desc limit 1;
 stamp:=clock_timestamp();
 insert into public.audit_logs(actor,action,target,at_time,previous_hash,event_hash)
 values(auth.uid(),operation,target,stamp,prior,encode(extensions.digest(jsonb_build_array(auth.uid(),operation,target,stamp,prior)::text,'sha256'),'hex'));
 return result;
end;$$;
create function public.claim_credential(id uuid,accept boolean) returns void language plpgsql security definer set search_path='' as $$
begin
 update public.credentials set status=case when accept then 'claimed' else 'declined' end,claimed_by=auth.uid()
 where code=id and status='sent' and recipient=lower(auth.jwt()->>'email') and issued_at>now()-interval '12 months';
 if not found then raise exception 'Chứng nhận không còn chờ nhận.';end if;
end;$$;
create function public.lookup_credential(id uuid) returns jsonb language sql security definer set search_path='' as $$
 select jsonb_build_object('organization',organization,'title',title,'award',award,'issued',issued_at,'status',status)
 from public.credentials where code=id and status in ('claimed','revoked');
$$;
revoke execute on function public.staff_action(text,jsonb),public.claim_credential(uuid,boolean) from public, anon;
grant execute on function public.staff_action(text,jsonb),public.claim_credential(uuid,boolean) to authenticated;
grant execute on function public.lookup_credential(uuid) to anon,authenticated;

commit;

-- CareerID · Gói dịch vụ, thanh toán VietQR, Hỗ trợ CV 1-1, Chương trình khoa
-- Chạy SAU supabase/schema.sql, trong Supabase → SQL Editor. Chạy lại nhiều lần vẫn an toàn.
-- Mọi bảng đều khóa trực tiếp (RLS, không có policy); người dùng chỉ thao tác qua các hàm bên dưới,
-- nên giá tiền, mã giảm giá, thời hạn gói đều do máy chủ quyết định, trình duyệt không sửa được.
begin;

create table if not exists public.billing_coupons(
 code text primary key check(code ~ '^[A-Z0-9]{3,24}$'),
 products text[] not null,
 percent int not null check(percent between 1 and 100),
 months int check(months between 1 and 36),
 first_year_only boolean not null default false,
 active boolean not null default true,
 note text not null default ''
);
insert into public.billing_coupons(code,products,percent,months,first_year_only,note) values
 ('NAMNHAT','{plus_12m}',100,3,true,'Ưu đãi sinh viên năm nhất: 3 tháng Plus miễn phí'),
 ('CLB20','{plus_12m}',20,null,false,'Ưu đãi câu lạc bộ đối tác: giảm 20%'),
 ('DAISU30','{plus_12m}',30,null,false,'Ưu đãi đại sứ CareerID: giảm 30%'),
 ('HOTROCV10','{cv_review}',10,null,false,'Giảm 10% lượt Hỗ trợ CV đầu tiên')
on conflict(code) do nothing;

create table if not exists public.subscriptions(
 user_id uuid primary key references auth.users on delete cascade,
 plan text not null default 'plus' check(plan in ('basic','plus')),
 source text not null check(source in ('paid','program','coupon','demo','gift')),
 start_at timestamptz not null default now(),
 end_at timestamptz not null,
 program_code text,
 updated_at timestamptz not null default now()
);

create table if not exists public.billing_orders(
 id uuid primary key default gen_random_uuid(),
 code text not null unique,
 user_id uuid not null references auth.users on delete cascade,
 product text not null check(product in ('plus_12m','cv_review','program_class')),
 amount int not null check(amount>=0),
 original_amount int not null check(original_amount>=0),
 coupon text, discount_note text, months int,
 status text not null default 'pending' check(status in ('pending','paid','cancelled','expired','refund_requested','refunded')),
 method text not null default 'vietqr' check(method in ('vietqr','demo','coupon','manual')),
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '48 hours',
 paid_at timestamptz, bank_reference text,
 refund_reason text, refunded_at timestamptz,
 review_id uuid
);
create index if not exists billing_orders_user on public.billing_orders(user_id, created_at desc);
create index if not exists billing_orders_status on public.billing_orders(status);

create table if not exists public.review_orders(
 id uuid primary key default gen_random_uuid(),
 code text not null,
 order_id uuid not null references public.billing_orders on delete cascade,
 user_id uuid not null references auth.users on delete cascade,
 cv_id text not null, cv_title text not null default '',
 cv_snapshot jsonb not null check(jsonb_typeof(cv_snapshot)='object' and octet_length(cv_snapshot::text)<=3145728),
 target_role text not null, job_description text not null default '', note text not null default '',
 status text not null default 'awaiting_payment'
   check(status in ('awaiting_payment','paid','assigned','in_review','qa','delivered','refunded','cancelled')),
 created_at timestamptz not null default now(),
 paid_at timestamptz, due_at timestamptz,
 expert uuid references auth.users on delete set null, expert_name text,
 feedback jsonb, follow_up jsonb,
 rating int check(rating between 1 and 5), rating_comment text
);
create index if not exists review_orders_user on public.review_orders(user_id, created_at desc);
create index if not exists review_orders_status on public.review_orders(status);

create table if not exists public.billing_usage(
 user_id uuid not null references auth.users on delete cascade,
 month text not null,
 jd_analyses int not null default 0,
 primary key(user_id, month)
);

create table if not exists public.programs(
 code text primary key check(code ~ '^[A-Z0-9-]{4,32}$'),
 name text not null, organization text not null, owner_email text not null,
 seats int not null default 30 check(seats between 1 and 2000),
 start_at timestamptz not null default now(), end_at timestamptz not null,
 created_at timestamptz not null default now()
);
create table if not exists public.program_members(
 program_code text not null references public.programs on delete cascade,
 user_id uuid not null references auth.users on delete cascade,
 joined_at timestamptz not null default now(),
 primary key(program_code, user_id)
);
create table if not exists public.program_requests(
 id uuid primary key default gen_random_uuid(),
 faculty text not null, class_name text not null, students int not null,
 contact_name text not null, contact_email text not null, contact_phone text, note text,
 status text not null default 'new' check(status in ('new','contacted','contracted')),
 created_at timestamptz not null default now()
);
create table if not exists public.payment_settings(
 id int primary key default 1 check(id=1),
 bank_bin text not null check(bank_bin ~ '^[0-9]{6}$'),
 bank_name text not null default '',
 account_no text not null check(account_no ~ '^[0-9]{6,19}$'),
 account_name text not null default '',
 updated_at timestamptz not null default now()
);

alter table public.billing_coupons enable row level security;
alter table public.subscriptions enable row level security;
alter table public.billing_orders enable row level security;
alter table public.review_orders enable row level security;
alter table public.billing_usage enable row level security;
alter table public.programs enable row level security;
alter table public.program_members enable row level security;
alter table public.program_requests enable row level security;
alter table public.payment_settings enable row level security;
revoke all on public.billing_coupons, public.subscriptions, public.billing_orders, public.review_orders,
 public.billing_usage, public.programs, public.program_members, public.program_requests, public.payment_settings
 from public, anon, authenticated;

/* ---------------------------------------------------------------- */
/* Hàm nội bộ                                                        */
/* ---------------------------------------------------------------- */

create or replace function public.billing_add_working_days(start_at timestamptz, days int) returns timestamptz
language plpgsql stable set search_path='' as $$
declare d timestamptz := start_at; added int := 0;
begin
 while added < days loop
  d := d + interval '1 day';
  if extract(isodow from (d at time zone 'Asia/Ho_Chi_Minh')) < 6 then added := added + 1; end if;
 end loop;
 return d;
end;$$;

create or replace function public.billing_is_plus(uid uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.subscriptions s where s.user_id=uid and s.plan='plus' and s.end_at>now());
$$;

create or replace function public.billing_order_json(o public.billing_orders) returns jsonb
language sql stable set search_path='' as $$
 select jsonb_build_object('id',o.id,'code',o.code,'product',o.product,'amount',o.amount,'originalAmount',o.original_amount,
  'coupon',o.coupon,'discountNote',o.discount_note,'months',o.months,'status',o.status,'method',o.method,
  'createdAt',o.created_at,'paidAt',o.paid_at,'expiresAt',o.expires_at,'refundReason',o.refund_reason,
  'refundedAt',o.refunded_at,'reviewId',o.review_id);
$$;

-- for_staff = false: học viên chỉ thấy nhận xét sau khi đã duyệt chất lượng (status delivered).
create or replace function public.billing_review_json(r public.review_orders, for_staff boolean) returns jsonb
language sql stable set search_path='' as $$
 select jsonb_build_object('id',r.id,'code',r.code,'orderId',r.order_id,'cvId',r.cv_id,'cvTitle',r.cv_title,
  'cvSnapshot',r.cv_snapshot,'targetRole',r.target_role,'jobDescription',r.job_description,'note',r.note,
  'status',r.status,'createdAt',r.created_at,'paidAt',r.paid_at,'dueAt',r.due_at,'expertName',r.expert_name,
  'feedback',case when for_staff or r.status='delivered' then r.feedback end,
  'followUp',r.follow_up,'rating',r.rating,'ratingComment',r.rating_comment);
$$;

-- Hết 48 giờ chưa thanh toán => hết hạn. Quá hạn 3 ngày làm việc chưa bàn giao => hoàn 100% (chờ quản trị chuyển lại tiền).
create or replace function public.billing_expire() returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.review_orders r set status='cancelled' from public.billing_orders o
  where o.id=r.order_id and o.status='pending' and o.expires_at<now() and r.status='awaiting_payment';
 update public.billing_orders set status='expired' where status='pending' and expires_at<now();
 with late as (
  update public.review_orders set status='refunded'
  where status in ('paid','assigned','in_review','qa') and due_at<now() returning order_id
 )
 update public.billing_orders o set status='refund_requested',
  refund_reason='[Tự động] Quá hạn bàn giao 3 ngày làm việc, hoàn 100%.'
 from late where o.id=late.order_id and o.status='paid';
end;$$;

create or replace function public.billing_mark_paid(p_order uuid, p_method text, p_reference text) returns void
language plpgsql security definer set search_path='' as $$
declare o public.billing_orders; s public.subscriptions; src text;
begin
 update public.billing_orders x set status='paid', paid_at=now(), method=p_method, bank_reference=p_reference
  where x.id=p_order and x.status in ('pending','expired','cancelled') returning * into o;
 if not found then raise exception 'Đơn không còn chờ thanh toán.'; end if;
 src := case when o.amount=0 then 'coupon' else 'paid' end;
 if o.product='plus_12m' then
  select * into s from public.subscriptions where user_id=o.user_id for update;
  if found and s.plan='plus' and s.end_at>now() then
   update public.subscriptions set end_at=s.end_at+make_interval(months=>coalesce(o.months,12)), source=src, updated_at=now()
   where user_id=o.user_id;
  else
   insert into public.subscriptions as cur(user_id,plan,source,start_at,end_at)
   values(o.user_id,'plus',src,now(),now()+make_interval(months=>coalesce(o.months,12)))
   on conflict(user_id) do update set plan='plus', source=excluded.source, start_at=excluded.start_at,
    end_at=excluded.end_at, program_code=null, updated_at=now();
  end if;
 elsif o.product='cv_review' and o.review_id is not null then
  update public.review_orders set status='paid', paid_at=now(), due_at=public.billing_add_working_days(now(),3)
  where id=o.review_id and status in ('awaiting_payment','cancelled');
 end if;
end;$$;

create or replace function public.billing_audit(op text, target text) returns void
language plpgsql security definer set search_path='' as $$
declare prior text; stamp timestamptz;
begin
 perform pg_advisory_xact_lock(374681);
 select event_hash into prior from public.audit_logs order by id desc limit 1;
 stamp := clock_timestamp();
 insert into public.audit_logs(actor,action,target,at_time,previous_hash,event_hash)
 values(auth.uid(),op,target,stamp,prior,encode(extensions.digest(jsonb_build_array(auth.uid(),op,target,stamp,prior)::text,'sha256'),'hex'));
end;$$;

-- Báo cáo lớp: chỉ số tổng hợp, không có tên, không có nội dung từng sinh viên. Dưới 10 người thì ẩn.
create or replace function public.program_report_build(p_code text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare p public.programs; total int; result jsonb;
begin
 select * into p from public.programs where code=p_code;
 if not found then raise exception 'Không tìm thấy chương trình.'; end if;
 select count(*) into total from public.program_members where program_code=p.code;
 result := jsonb_build_object('code',p.code,'name',p.name,'organization',p.organization,'members',total,
  'seats',p.seats,'endAt',p.end_at,'threshold',10,'visible',total>=10,'completedProfilePct',0,'avgEntries',0,
  'evidencePct',0,'verifiedPct',0,'cvReadyPct',0,'topSkills','[]'::jsonb,'entryTypes','[]'::jsonb,
  'readiness',jsonb_build_object('low',0,'medium',0,'high',0));
 if total < 10 then return result; end if;
 with m as (
  select pr.user_id, pr.portfolio from public.program_members pm
  join public.profiles pr on pr.user_id=pm.user_id and pr.delete_at is null
  where pm.program_code=p.code
 ), e as (
  select m.user_id, x as entry from m cross join lateral jsonb_array_elements(coalesce(m.portfolio->'entries','[]'::jsonb)) x
  where coalesce(x->>'draft','false')<>'true'
 ), per as (
  select m.user_id,
   (select count(*) from e where e.user_id=m.user_id) as n,
   (select count(*) from e where e.user_id=m.user_id and (jsonb_array_length(coalesce(e.entry->'files','[]'::jsonb))>0
     or coalesce(e.entry->>'url','')<>'')) as ev,
   exists(select 1 from jsonb_array_elements(coalesce(m.portfolio->'careeridCvs','[]'::jsonb)) c where c->>'status'='done') as cv_ready
  from m
 ), sk as (
  select lower(trim(s)) as k, min(trim(s)) as name, count(*) as cnt
  from e cross join lateral regexp_split_to_table(coalesce(e.entry->>'skills',''), '\s*[,;]\s*') s
  where trim(s)<>'' group by 1 order by 3 desc, 2 limit 8
 ), ty as (
  select coalesce(nullif(e.entry->>'type',''),'Khác') as name, count(*) as cnt from e group by 1 order by 2 desc limit 8
 )
 select result || jsonb_build_object(
  'completedProfilePct',(select round(100.0*count(*) filter (where n>=3)/greatest(count(*),1)) from per),
  'avgEntries',(select coalesce(round(avg(n)::numeric,1),0) from per),
  'evidencePct',(select round(100.0*coalesce(sum(ev),0)/greatest(coalesce(sum(n),0),1)) from per),
  'verifiedPct',(select round(100.0*count(*) filter (where case when e.entry->>'trustLevel' ~ '^[0-9]+$'
     then (e.entry->>'trustLevel')::int else 0 end>=2)/greatest(count(*),1)) from e),
  'cvReadyPct',(select round(100.0*count(*) filter (where cv_ready)/greatest(count(*),1)) from per),
  'topSkills',coalesce((select jsonb_agg(jsonb_build_object('name',name,'count',cnt) order by cnt desc, name) from sk),'[]'::jsonb),
  'entryTypes',coalesce((select jsonb_agg(jsonb_build_object('name',name,'count',cnt) order by cnt desc, name) from ty),'[]'::jsonb),
  'readiness',(select jsonb_build_object('low',count(*) filter (where n<3),
     'medium',count(*) filter (where n>=3 and not (n>=6 and cv_ready)),
     'high',count(*) filter (where n>=6 and cv_ready)) from per)
 ) into result;
 return result;
end;$$;

/* ---------------------------------------------------------------- */
/* Hàm cho người dùng                                                */
/* ---------------------------------------------------------------- */

create or replace function public.billing_state() returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); s public.subscriptions; sub jsonb; cur_month text;
begin
 if uid is null then raise exception 'Cần đăng nhập.'; end if;
 perform public.billing_expire();
 cur_month := to_char(now() at time zone 'Asia/Ho_Chi_Minh','YYYY-MM');
 select * into s from public.subscriptions where user_id=uid;
 if found then
  sub := jsonb_build_object('plan',s.plan,'source',s.source,'startAt',s.start_at,'endAt',s.end_at,
   'programCode',s.program_code,'programName',(select name from public.programs where code=s.program_code));
 end if;
 return jsonb_build_object(
  'subscription',sub,
  'orders',coalesce((select jsonb_agg(public.billing_order_json(o) order by o.created_at desc)
    from public.billing_orders o where o.user_id=uid),'[]'::jsonb),
  'reviews',coalesce((select jsonb_agg(public.billing_review_json(r,false) order by r.created_at desc)
    from public.review_orders r where r.user_id=uid),'[]'::jsonb),
  'usage',jsonb_build_object('month',cur_month,'jdAnalyses',coalesce((select u.jd_analyses from public.billing_usage u
    where u.user_id=uid and u.month=cur_month),0)),
  'programSeat',(select jsonb_build_object('code',p.code,'name',p.name,'organization',p.organization,'endAt',p.end_at)
    from public.program_members pm join public.programs p on p.code=pm.program_code
    where pm.user_id=uid order by pm.joined_at desc limit 1));
end;$$;

create or replace function public.billing_create_order(product text, coupon text, review jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 uid uuid := auth.uid();
 v_product text := billing_create_order.product;
 v_coupon text := upper(trim(coalesce(billing_create_order.coupon,'')));
 v_review jsonb := billing_create_order.review;
 base int; v_months int; amount int; c public.billing_coupons; start_txt text; start_d date; diff int;
 new_code text; o public.billing_orders; r public.review_orders; local_now timestamp;
begin
 if uid is null then raise exception 'Cần đăng nhập để đặt mua.'; end if;
 if v_product='plus_12m' then base := 99000; v_months := 12;
 elsif v_product='cv_review' then base := 249000; v_months := null;
 elsif v_product='program_class' then raise exception 'Chương trình khoa đăng ký qua biểu mẫu tại trang Chương trình khoa.';
 else raise exception 'Sản phẩm không hợp lệ.'; end if;
 if (select count(*) from public.billing_orders x where x.user_id=uid and x.status='pending')>=5 then
  raise exception 'Bạn đang có 5 đơn chờ thanh toán. Hãy hủy bớt đơn cũ.';
 end if;
 amount := base;
 if v_coupon<>'' then
  select * into c from public.billing_coupons x where x.code=v_coupon and x.active and v_product=any(x.products);
  if not found then raise exception 'Mã giảm giá không đúng hoặc không áp dụng cho sản phẩm này.'; end if;
  if c.first_year_only then
   select pr.portfolio->'profile'->>'start' into start_txt from public.profiles pr where pr.user_id=uid;
   if coalesce(start_txt,'') !~ '^[0-9]{4}-[0-9]{2}' then
    raise exception 'Mã NAMNHAT chỉ dành cho sinh viên năm nhất (hồ sơ bắt đầu học trong 12 tháng gần đây).';
   end if;
   start_d := to_date(left(start_txt,7)||'-01','YYYY-MM-DD');
   local_now := now() at time zone 'Asia/Ho_Chi_Minh';
   diff := (extract(year from local_now)::int-extract(year from start_d)::int)*12
         + (extract(month from local_now)::int-extract(month from start_d)::int);
   if diff < -3 or diff > 12 then
    raise exception 'Mã NAMNHAT chỉ dành cho sinh viên năm nhất (hồ sơ bắt đầu học trong 12 tháng gần đây).';
   end if;
  end if;
  if exists(select 1 from public.billing_orders x where x.user_id=uid and x.coupon=c.code
            and x.status in ('pending','paid','refund_requested')) then
   raise exception 'Bạn đã dùng mã giảm giá này rồi.';
  end if;
  amount := round(base*(100-c.percent)/100.0)::int;
  v_months := coalesce(c.months, v_months);
 end if;
 if v_product='cv_review' then
  if v_review is null or jsonb_typeof(v_review)<>'object' or jsonb_typeof(v_review->'cvSnapshot')<>'object' then
   raise exception 'Chọn CV cần rà soát.';
  end if;
  if length(trim(coalesce(v_review->>'targetRole','')))<2 then raise exception 'Nhập vị trí ứng tuyển.'; end if;
  if octet_length((v_review->'cvSnapshot')::text)>3145728 then raise exception 'CV quá lớn (tối đa 3 MB, hãy bỏ ảnh đại diện nặng).'; end if;
 end if;
 loop
  select 'CID'||string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',(get_byte(b.v,i)%32)+1,1),'' order by i)
  into new_code from (select extensions.gen_random_bytes(7) as v) b cross join generate_series(0,6) i;
  exit when not exists(select 1 from public.billing_orders x where x.code=new_code);
 end loop;
 insert into public.billing_orders(code,user_id,product,amount,original_amount,coupon,discount_note,months,method)
 values(new_code,uid,v_product,amount,base,nullif(v_coupon,''),case when v_coupon<>'' then c.note end,v_months,
  case when amount=0 then 'coupon' else 'vietqr' end)
 returning * into o;
 if v_product='cv_review' then
  insert into public.review_orders(code,order_id,user_id,cv_id,cv_title,cv_snapshot,target_role,job_description,note)
  values(new_code,o.id,uid,left(coalesce(v_review->>'cvId',''),80),left(coalesce(v_review->>'cvTitle',''),200),
   v_review->'cvSnapshot',left(trim(v_review->>'targetRole'),200),left(coalesce(v_review->>'jobDescription',''),8000),
   left(coalesce(v_review->>'note',''),2000))
  returning * into r;
  update public.billing_orders x set review_id=r.id where x.id=o.id;
 end if;
 if amount=0 then perform public.billing_mark_paid(o.id,'coupon',null); end if;
 select * into o from public.billing_orders x where x.id=o.id;
 if r.id is not null then select * into r from public.review_orders x where x.id=r.id; end if;
 return jsonb_build_object('order',public.billing_order_json(o),
  'review',case when r.id is null then null else public.billing_review_json(r,false) end);
end;$$;

create or replace function public.billing_cancel_order(order_id uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
 update public.billing_orders x set status='cancelled'
 where x.id=billing_cancel_order.order_id and x.user_id=auth.uid() and x.status='pending';
 if not found then raise exception 'Chỉ hủy được đơn đang chờ thanh toán.'; end if;
 update public.review_orders x set status='cancelled'
 where x.order_id=billing_cancel_order.order_id and x.status='awaiting_payment';
end;$$;

create or replace function public.billing_request_refund(order_id uuid, reason text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if length(trim(coalesce(billing_request_refund.reason,'')))<5 then raise exception 'Ghi ngắn gọn lý do hoàn tiền.'; end if;
 update public.billing_orders x set status='refund_requested', refund_reason=left(trim(billing_request_refund.reason),1000)
 where x.id=billing_request_refund.order_id and x.user_id=auth.uid() and x.status='paid' and x.amount>0
  and x.paid_at>now()-interval '7 days'
  and (x.product='plus_12m' or (x.product='cv_review' and exists(select 1 from public.review_orders r
       where r.id=x.review_id and r.status in ('paid','assigned'))));
 if not found then
  raise exception 'Đơn này không đủ điều kiện hoàn tiền (Plus: 7 ngày; Hỗ trợ CV: trước khi chuyên gia bắt đầu).';
 end if;
end;$$;

create or replace function public.billing_use_jd() returns int
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); cur_month text := to_char(now() at time zone 'Asia/Ho_Chi_Minh','YYYY-MM'); used int;
begin
 if uid is null then raise exception 'Cần đăng nhập.'; end if;
 insert into public.billing_usage as u(user_id,month,jd_analyses) values(uid,cur_month,1)
 on conflict(user_id,month) do update set jd_analyses=u.jd_analyses+1
 returning u.jd_analyses into used;
 if used>3 and not public.billing_is_plus(uid) then
  raise exception 'Gói Basic có 3 lượt phân tích tin tuyển dụng mỗi tháng. Nâng cấp CareerID Plus để dùng không giới hạn.';
 end if;
 return used;
end;$$;

create or replace function public.review_follow_up(review_id uuid, question text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if length(trim(coalesce(review_follow_up.question,'')))<5 then raise exception 'Câu hỏi quá ngắn.'; end if;
 update public.review_orders x
 set follow_up=jsonb_build_object('question',left(trim(review_follow_up.question),1000),'askedAt',now())
 where x.id=review_follow_up.review_id and x.user_id=auth.uid() and x.status='delivered' and x.follow_up is null
  and coalesce((x.feedback->>'deliveredAt')::timestamptz,x.paid_at)>now()-interval '7 days';
 if not found then raise exception 'Mỗi lượt Hỗ trợ CV có 1 câu hỏi bổ sung trong 7 ngày sau khi nhận kết quả.'; end if;
end;$$;

create or replace function public.review_rate(review_id uuid, rating int, comment text) returns void
language plpgsql security definer set search_path='' as $$
begin
 if review_rate.rating is null or review_rate.rating not between 1 and 5 then raise exception 'Chọn từ 1 đến 5 sao.'; end if;
 update public.review_orders x set rating=review_rate.rating, rating_comment=left(coalesce(review_rate.comment,''),1000)
 where x.id=review_rate.review_id and x.user_id=auth.uid() and x.status='delivered';
 if not found then raise exception 'Chỉ đánh giá được lượt đã nhận kết quả.'; end if;
end;$$;

create or replace function public.program_join(join_code text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); p public.programs; taken int;
begin
 if uid is null then raise exception 'Cần đăng nhập.'; end if;
 select * into p from public.programs x where x.code=upper(trim(coalesce(program_join.join_code,''))) for update;
 if not found or p.end_at<now() then raise exception 'Mã chương trình không đúng hoặc đã hết hạn.'; end if;
 if not exists(select 1 from public.program_members m where m.program_code=p.code and m.user_id=uid) then
  select count(*) into taken from public.program_members m where m.program_code=p.code;
  if taken>=p.seats then raise exception 'Lớp đã đủ % chỗ. Liên hệ khoa để mở thêm.', p.seats; end if;
  insert into public.program_members(program_code,user_id) values(p.code,uid);
 end if;
 insert into public.subscriptions as cur(user_id,plan,source,start_at,end_at,program_code)
 values(uid,'plus','program',now(),p.end_at,p.code)
 on conflict(user_id) do update set plan='plus',
  source=case when cur.end_at>excluded.end_at then cur.source else 'program' end,
  start_at=case when cur.end_at>now() then cur.start_at else now() end,
  end_at=greatest(cur.end_at,excluded.end_at), program_code=excluded.program_code, updated_at=now();
 return jsonb_build_object('code',p.code,'name',p.name,'organization',p.organization,'endAt',p.end_at);
end;$$;

create or replace function public.billing_settings() returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('bankBin',s.bank_bin,'bankName',s.bank_name,'accountNo',s.account_no,'accountName',s.account_name)
 from public.payment_settings s where s.id=1;
$$;

create or replace function public.program_report(join_code text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.programs; email text := lower(coalesce(auth.jwt()->>'email',''));
begin
 if auth.uid() is null then raise exception 'Cần đăng nhập.'; end if;
 select * into p from public.programs x where x.code=upper(trim(coalesce(program_report.join_code,'')));
 if not found then raise exception 'Không tìm thấy chương trình.'; end if;
 if lower(p.owner_email)<>email and not exists(select 1 from public.staff s where s.user_id=auth.uid()
   and (s.role='admin' or (s.role='partner' and s.organization=p.organization))) then
  raise exception 'Chỉ người phụ trách chương trình mới xem được báo cáo lớp.';
 end if;
 return public.program_report_build(p.code);
end;$$;

create or replace function public.program_request(details jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare d jsonb := program_request.details;
begin
 if jsonb_typeof(d)<>'object' or length(trim(coalesce(d->>'faculty','')))<2 or length(trim(coalesce(d->>'className','')))<1
  or length(trim(coalesce(d->>'contactName','')))<2 or coalesce(d->>'contactEmail','') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  or coalesce(d->>'students','') !~ '^[0-9]{1,4}$' then
  raise exception 'Điền đủ khoa, lớp, số sinh viên, họ tên và email liên hệ.';
 end if;
 if (select count(*) from public.program_requests x where x.contact_email=lower(trim(d->>'contactEmail'))
     and x.created_at>now()-interval '1 hour')>=3
  or (select count(*) from public.program_requests x where x.created_at>now()-interval '1 minute')>=20 then
  raise exception 'Đã nhận yêu cầu của bạn. Vui lòng chờ chúng tôi liên hệ.';
 end if;
 insert into public.program_requests(faculty,class_name,students,contact_name,contact_email,contact_phone,note)
 values(left(trim(d->>'faculty'),200),left(trim(d->>'className'),200),(d->>'students')::int,left(trim(d->>'contactName'),120),
  lower(trim(d->>'contactEmail')),left(trim(coalesce(d->>'contactPhone','')),30),left(coalesce(d->>'note',''),2000));
end;$$;

/* ---------------------------------------------------------------- */
/* Cổng vận hành (bảng staff + xác thực hai lớp)                     */
/* admin: đơn hàng, hoàn tiền, tài khoản nhận tiền, chương trình     */
/* expert: nhận đơn Hỗ trợ CV, viết nhận xét, trả lời câu hỏi thêm    */
/* moderator: duyệt chất lượng nhận xét trước khi gửi học viên       */
/* partner: xem báo cáo lớp của tổ chức mình                         */
/* ---------------------------------------------------------------- */

create or replace function public.staff_billing(operation text, details jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 member public.staff; op text := staff_billing.operation; d jsonb := coalesce(staff_billing.details,'{}'::jsonb);
 target text := coalesce(d->>'id',''); result jsonb := '{"ok":true}'::jsonb; o public.billing_orders;
 email text := lower(coalesce(auth.jwt()->>'email','')); fb jsonb;
begin
 select * into member from public.staff where user_id=auth.uid();
 if not found or (auth.jwt()->>'aal') is distinct from 'aal2' then
  raise exception 'Cần tài khoản được cấp quyền và xác thực hai lớp.';
 end if;
 perform public.billing_expire();

 if op='orders' and member.role='admin' then
  select coalesce(jsonb_agg(public.billing_order_json(x)||jsonb_build_object('userEmail',coalesce(u.email,''),
    'userName',coalesce(p.portfolio->'profile'->>'name','')) order by x.created_at desc),'[]'::jsonb) into result
  from (select * from public.billing_orders y where coalesce(d->>'status','all') in ('all',y.status)
        order by y.created_at desc limit 200) x
  left join auth.users u on u.id=x.user_id left join public.profiles p on p.user_id=x.user_id;
  return result;
 elsif op='get_settings' and member.role='admin' then
  return public.billing_settings();
 elsif op='programs' and member.role in ('admin','partner') then
  select coalesce(jsonb_agg(jsonb_build_object('code',x.code,'name',x.name,'organization',x.organization,
    'ownerEmail',x.owner_email,'seats',x.seats,'endAt',x.end_at,
    'members',(select count(*) from public.program_members m where m.program_code=x.code)) order by x.created_at desc),'[]'::jsonb)
  into result from public.programs x
  where member.role='admin' or lower(x.owner_email)=email or x.organization=member.organization;
  return result;
 elsif op='program_report' and member.role in ('admin','partner') then
  if member.role='partner' and not exists(select 1 from public.programs x where x.code=upper(coalesce(d->>'code',''))
     and (lower(x.owner_email)=email or x.organization=member.organization)) then
   raise exception 'Không có quyền xem báo cáo lớp này.';
  end if;
  return public.program_report_build(upper(coalesce(d->>'code','')));
 elsif op='program_requests' and member.role='admin' then
  select coalesce(jsonb_agg(jsonb_build_object('id',x.id,'faculty',x.faculty,'className',x.class_name,'students',x.students,
    'contactName',x.contact_name,'contactEmail',x.contact_email,'contactPhone',x.contact_phone,'note',x.note,
    'status',x.status,'createdAt',x.created_at) order by x.created_at desc),'[]'::jsonb)
  into result from (select * from public.program_requests order by created_at desc limit 200) x;
  return result;
 elsif op='reviews' and member.role in ('admin','moderator','expert') then
  select coalesce(jsonb_agg(public.billing_review_json(r,true)||jsonb_build_object('userName',
    coalesce(p.portfolio->'profile'->>'name','')) order by r.due_at nulls last, r.created_at),'[]'::jsonb)
  into result from public.review_orders r left join public.profiles p on p.user_id=r.user_id
  where (r.status='paid' and member.role in ('admin','expert'))
   or (r.status in ('assigned','in_review') and (member.role in ('admin','moderator') or r.expert=auth.uid()))
   or (r.status='qa' and (member.role in ('admin','moderator') or r.expert=auth.uid()))
   or (r.status='delivered' and r.follow_up is not null and r.follow_up->>'answer' is null
       and (member.role='admin' or r.expert=auth.uid()));
  return result;

 elsif op='confirm' and member.role='admin' then
  perform public.billing_mark_paid(target::uuid,'manual',nullif(left(coalesce(d->>'reference',''),120),''));
 elsif op='refund' and member.role='admin' then
  if length(trim(coalesce(d->>'reason','')))<4 then raise exception 'Ghi lý do hoàn tiền.'; end if;
  update public.billing_orders x set status='refunded', refunded_at=now(),
   refund_reason=coalesce(x.refund_reason||' · ','')||'Quản trị: '||left(d->>'reason',500)
  where x.id=target::uuid and x.status in ('paid','refund_requested') returning * into o;
  if not found then raise exception 'Đơn không ở trạng thái hoàn được.'; end if;
  if o.product='plus_12m' then
   update public.subscriptions s set end_at=greatest(now(),s.end_at-make_interval(months=>coalesce(o.months,12))), updated_at=now()
   where s.user_id=o.user_id and s.source in ('paid','coupon');
  elsif o.review_id is not null then
   update public.review_orders r set status='refunded' where r.id=o.review_id and r.status<>'delivered';
  end if;
 elsif op='reject_refund' and member.role='admin' then
  if length(trim(coalesce(d->>'reason','')))<4 then raise exception 'Ghi lý do từ chối.'; end if;
  update public.billing_orders x set status='paid', refund_reason=coalesce(x.refund_reason,'')||' · Từ chối: '||left(d->>'reason',500)
  where x.id=target::uuid and x.status='refund_requested';
  if not found then raise exception 'Đơn không còn chờ hoàn tiền.'; end if;
 elsif op='settings' and member.role='admin' then
  insert into public.payment_settings as cur(id,bank_bin,bank_name,account_no,account_name)
  values(1,coalesce(d->>'bankBin',''),left(coalesce(d->>'bankName',''),80),coalesce(d->>'accountNo',''),
   upper(left(coalesce(d->>'accountName',''),80)))
  on conflict(id) do update set bank_bin=excluded.bank_bin, bank_name=excluded.bank_name,
   account_no=excluded.account_no, account_name=excluded.account_name, updated_at=now();
  target := 'payment_settings';
 elsif op='create_program' and member.role='admin' then
  if coalesce(d->>'ownerEmail','') !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Email người phụ trách không hợp lệ.'; end if;
  insert into public.programs(code,name,organization,owner_email,seats,end_at)
  values(upper(trim(d->>'code')),left(trim(d->>'name'),200),left(trim(d->>'organization'),200),lower(trim(d->>'ownerEmail')),
   coalesce((d->>'seats')::int,30),((d->>'endAt')::date::text||' 23:59:59 Asia/Ho_Chi_Minh')::timestamptz);
  target := upper(trim(d->>'code'));
 elsif op='request_status' and member.role='admin' then
  update public.program_requests x set status=d->>'status' where x.id=target::uuid;
  if not found then raise exception 'Không tìm thấy yêu cầu.'; end if;
 elsif op='claim_review' and member.role in ('admin','expert') then
  update public.review_orders r set status='in_review', expert=auth.uid(),
   expert_name=coalesce(nullif(left(trim(d->>'name'),120),''),'Chuyên gia CareerID')
  where r.id=target::uuid and r.status in ('paid','assigned');
  if not found then raise exception 'Đơn đã có chuyên gia khác nhận.'; end if;
 elsif op='submit_review' and member.role in ('admin','expert') then
  fb := d->'feedback';
  if jsonb_typeof(fb)<>'object' or length(trim(coalesce(fb->>'overall','')))<20 or jsonb_typeof(fb->'sections')<>'array'
   or octet_length(fb::text)>65536 then
   raise exception 'Nhận xét cần phần tổng quan (tối thiểu 20 ký tự) và các mục chấm điểm.';
  end if;
  update public.review_orders r set status='qa', expert=coalesce(r.expert,auth.uid()),
   feedback=fb||jsonb_build_object('simulated',false,'expertName',coalesce(nullif(fb->>'expertName',''),r.expert_name,'Chuyên gia CareerID'))
  where r.id=target::uuid and r.status in ('paid','assigned','in_review') and (r.expert=auth.uid() or member.role='admin');
  if not found then raise exception 'Không thể gửi nhận xét cho đơn này.'; end if;
 elsif op='approve_review' and member.role in ('admin','moderator') then
  update public.review_orders r set status='delivered', feedback=r.feedback||jsonb_build_object('deliveredAt',now())
  where r.id=target::uuid and r.status='qa';
  if not found then raise exception 'Nhận xét không còn chờ duyệt.'; end if;
 elsif op='return_review' and member.role in ('admin','moderator') then
  update public.review_orders r set status='in_review' where r.id=target::uuid and r.status='qa';
  if not found then raise exception 'Nhận xét không còn chờ duyệt.'; end if;
  target := target||' '||left(coalesce(d->>'reason',''),300);
 elsif op='answer_followup' and member.role in ('admin','expert') then
  if length(trim(coalesce(d->>'answer','')))<5 then raise exception 'Câu trả lời quá ngắn.'; end if;
  update public.review_orders r set follow_up=r.follow_up||jsonb_build_object('answer',left(trim(d->>'answer'),4000),'answeredAt',now())
  where r.id=target::uuid and r.status='delivered' and r.follow_up is not null and r.follow_up->>'answer' is null
   and (r.expert=auth.uid() or member.role='admin');
  if not found then raise exception 'Câu hỏi đã được trả lời.'; end if;
 else
  raise exception 'Không có quyền thực hiện.';
 end if;
 perform public.billing_audit('billing:'||op, left(target,600));
 return result;
end;$$;

/* ---------------------------------------------------------------- */
/* Giới hạn gói trên máy chủ: Basic có 1 liên kết chia sẻ đang mở     */
/* ---------------------------------------------------------------- */

create or replace function public.billing_share_limit() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if not public.billing_is_plus(new.owner) and (select count(*) from public.share_links l
    where l.owner=new.owner and l.revoked_at is null and l.expires_at>now())>=1 then
  raise exception 'Gói Basic có 1 liên kết chia sẻ đang mở. Thu hồi liên kết cũ hoặc nâng cấp CareerID Plus để tạo thêm.';
 end if;
 return new;
end;$$;
drop trigger if exists share_plan_limit on public.share_links;
create trigger share_plan_limit before insert on public.share_links
for each row execute function public.billing_share_limit();

/* ---------------------------------------------------------------- */
/* Quyền gọi hàm                                                     */
/* ---------------------------------------------------------------- */

revoke execute on function
 public.billing_add_working_days(timestamptz,int), public.billing_is_plus(uuid),
 public.billing_order_json(public.billing_orders), public.billing_review_json(public.review_orders,boolean),
 public.billing_expire(), public.billing_mark_paid(uuid,text,text), public.billing_audit(text,text),
 public.program_report_build(text), public.billing_share_limit()
 from public, anon, authenticated;

revoke execute on function
 public.billing_state(), public.billing_create_order(text,text,jsonb), public.billing_cancel_order(uuid),
 public.billing_request_refund(uuid,text), public.billing_use_jd(), public.review_follow_up(uuid,text),
 public.review_rate(uuid,int,text), public.program_join(text), public.program_report(text),
 public.staff_billing(text,jsonb), public.billing_settings(), public.program_request(jsonb)
 from public, anon;
grant execute on function
 public.billing_state(), public.billing_create_order(text,text,jsonb), public.billing_cancel_order(uuid),
 public.billing_request_refund(uuid,text), public.billing_use_jd(), public.review_follow_up(uuid,text),
 public.review_rate(uuid,int,text), public.program_join(text), public.program_report(text),
 public.staff_billing(text,jsonb)
 to authenticated;
grant execute on function public.billing_settings(), public.program_request(jsonb) to anon, authenticated;

commit;

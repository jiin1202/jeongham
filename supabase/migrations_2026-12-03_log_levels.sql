-- 피부 기록의 정도를 4단계(0~3)에서 5단계(0~4)로 늘린다.
-- 예전 3(심함)은 새 4(심함)로 옮긴다. Supabase SQL 편집기에 통째로 붙여 한 번만 실행한다.
-- 순서가 중요하다: 제한을 먼저 풀고 → 값을 옮기고 → 새 제한을 건다.
alter table skin_logs drop constraint if exists skin_logs_trouble_check;
alter table skin_logs drop constraint if exists skin_logs_oil_check;
alter table skin_logs drop constraint if exists skin_logs_dry_check;
alter table skin_logs drop constraint if exists skin_logs_irritation_check;

update skin_logs set trouble = 4 where trouble = 3;
update skin_logs set oil = 4 where oil = 3;
update skin_logs set dry = 4 where dry = 3;
update skin_logs set irritation = 4 where irritation = 3;

alter table skin_logs add constraint skin_logs_trouble_check check (trouble between 0 and 4);
alter table skin_logs add constraint skin_logs_oil_check check (oil between 0 and 4);
alter table skin_logs add constraint skin_logs_dry_check check (dry between 0 and 4);
alter table skin_logs add constraint skin_logs_irritation_check check (irritation between 0 and 4);

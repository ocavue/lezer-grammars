where if 1 = 1 then 2 = 2 else 3 = 3 and 4 = 4
select 1
where if 1 = 1 then 2 = 2 else (3 = 3 and 4 = 4)
select 2
where (1 = 1 implies 2 = 2) implies 3 = 3
select 3
where 1 = 1 implies (2 = 2 implies 3 = 3)
select 4

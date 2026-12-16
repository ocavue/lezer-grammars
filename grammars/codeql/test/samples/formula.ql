from int n
where n in [1 .. 5] and not exists(int m | m in [1 .. 5] and m > n)
select n.toString()

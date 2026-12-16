{ local n = 3, assert n > 0: 'size',
  x:: n, 'y'::: self.x, z+:: [1], tags+::: {},
  scale(k=1):: k * n, [if n > 1 then 'big']: true,
}

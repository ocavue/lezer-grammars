{
  bad: , good:1,
  missing: 1 + ,
  ready: false,
  hidden: { [k]:: 1 for k in xs },
  visible: { [k]: 1 for k in xs },
  forced: { [k]::: 1 for k in xs },
  ordinary: { [k]::: 1 },
  base: super,
  inherited: super[k],
  args: f(x=2, 1),
  ordered: f(1, x=2, y=3,),
  empty: |||
|||,
  text: 'ok',
}

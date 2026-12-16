upper = [for s in var.list : upper(s)]
pairs = [for k, v in var.map : "${k}=${v}" if v != ""]
obj   = { for k, v in var.map : k => upper(v) }
group = { for s in var.list : substr(s, 0, 1) => s... }
lines = [
  for item in var.items :
  item.name
  if item.enabled
]

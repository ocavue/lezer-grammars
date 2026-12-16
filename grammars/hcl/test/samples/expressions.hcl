sum     = 1 + 2 * 3 - 4 / 2 % 5
compare = a >= b && c < d || !e
equal   = a == b != c
neg     = -x
cond    = var.enabled ? "on" : "off"
nested  = a ? b ? 1 : 2 : 3
paren   = (1 + 2) * 3
call    = max(1, 2, 3)
spread  = min(var.list...)
empty   = timestamp()
multi   = concat(
  ["a"],
  ["b"],
)
provider_fn = provider::aws::arn_parse(arn)
attr    = aws_instance.web.id
index   = var.list[0]
legacy  = var.list.0
splat   = aws_instance.web[*].id
attr_splat = aws_instance.web.*.id
map     = var.map["key"]

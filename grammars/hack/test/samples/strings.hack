<?hh
function strings(): void {
  $single = 'it\'s $not {$code} \n';
  $double = "tab\t \$x \x41 \u{1F600} \101 \{ \q";
  $simple = "Hi $name, $user->name and $list[0] $map[key] $map[$id]!";
  $ends = "$a->b->c $a[0][1] $5 $ {x} $a-> $";
  $braces = "{$user->getName()->first[0]} ${name} ${map['k']} {$a['b']}";
  $nested = "a {$f("b {$c}")} d";
  $this_one = "$this->id {$this->id}";
  $multi = "first
  second $line
  third";
  $doc = <<<EOT
Dear $name,
  {$order->total()} \$5 \n "quoted" 'single'
EOTX EOT is not the end
EOT;
  $quoted = <<<"HTML"
<b>$x</b>
HTML;
  $raw = <<<'RAW'
No $interpolation \n {$here}
 RAW;
RAW;
  f(<<<A
a
A
  );
}

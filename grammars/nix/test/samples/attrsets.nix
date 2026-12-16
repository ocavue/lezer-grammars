rec {
  a = 1;
  b.c.d = a;
  "quoted key" = 2;
  ${dynamic} = 3;
  x."y z".${w} = 4;
  inherit a;
  inherit (lib) mkIf mkOption;
  inherit ({ e = 1; }) e;
  or = 6;
  selOr = b.or;
  sel = b.c.d;
  selDefault = b.c.missing or 5;
  selString = b."c".${"d"};
  has = b ? c.d;
  nested = { inner = { deep = true; }; };
  list = [ 1 2.5 .5 0.25 1.0e3 "s" null true false (x: x) { } [ ] ];
  apply = builtins.map (x: x * 2) [ 1 2 3 ];
}

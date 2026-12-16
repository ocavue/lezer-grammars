{
  relative = ./foo/bar.nix;
  parent = ../default.nix;
  bare = foo/bar;
  absolute = /etc/nixos/configuration.nix;
  home = ~/projects/x;
  search = <nixpkgs>;
  searchSub = <nixpkgs/lib>;
  interp = ./src/${name}.c;
  interpStart = ./${name};
  interpMiddle = ./a/${b}/c-${d}.txt;
  homeInterp = ~/${dir}/x;
  uri = https://nixos.org/channels/nixos-unstable;
  uri2 = mirror://gnu/hello/hello-2.12.tar.gz;
  division = a / b;
  update = a // b;
  call = import ./lib { inherit pkgs; };
}

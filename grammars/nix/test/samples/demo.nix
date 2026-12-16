{ lib, stdenv, fetchFromGitHub, pkg-config, openssl ? null, ... }@args:

# A small package with a build script and a few options.
let
  version = "1.4.2";
  pname = "hello-tool";
  enableTls = openssl != null;
in
stdenv.mkDerivation rec {
  inherit pname version;

  src = fetchFromGitHub {
    owner = "example";
    repo = pname;
    rev = "v${version}";
    hash = "sha256-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
  };

  nativeBuildInputs = [ pkg-config ];
  buildInputs = lib.optional enableTls openssl ++ [ ./vendor/libfoo ];

  patches = [ ./fix-build.patch ];

  configureFlags = [
    "--prefix=${placeholder "out"}"
  ] ++ lib.optionals enableTls [ "--with-tls" ];

  postInstall = ''
    mkdir -p $out/share/doc
    cp README.md $out/share/doc/
    echo "''${HOME}" > $out/home.txt
  '';

  /* Metadata for the package set. */
  meta = with lib; {
    description = "Prints a friendly greeting";
    homepage = https://example.org/hello;
    license = licenses.mit;
    platforms = platforms.unix;
    broken = stdenv.isDarwin && !(args ? allowDarwin);
  };
}

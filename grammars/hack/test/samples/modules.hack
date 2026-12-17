<?hh
<<file: __EnableUnstableFeatures('modules'), __Strict>>

new module app.core {}
module app.core;

namespace App\Core {
  use namespace HH\Lib\Str;
  use type App\{User, Account as Acct};
  use function App\run, App\stop;
  use const App\VERSION;
  use App\Mixed\{type A, function b, const C, namespace D,};

  const string NAME = 'core';
  const DEBUG = false;

  internal function helper(): void;
  public function shared(): int {
    return \App\run(namespace\local());
  }
}

namespace {
  require_once __DIR__.'/../vendor/autoload.hack';
  include 'a.php';
}

<?hh
<<__Sealed(Cat::class, Dog::class), __ConsistentConstruct>>
abstract class Animal<T as arraykey> extends Base<T> implements IAnimal, \Ns\HasName<string> {
  use Walks, Talks<T>;
  require extends Base<T>;

  const int LEGS = 4, EYES = 2;
  const type = 'keyword as a name';
  abstract const string KIND;
  abstract const type TFood as Food super Fish;
  const type TItem<T> = vec<T>;
  const ctx C as [defaults] = [io, rx];
  abstract const ctx CFeed;

  private static ?dict<string, T> $cache = null, $other;
  protected readonly vec<int> $ids = vec[];
  <<__LateInit>> public string $name;

  public function __construct(
    private T $id,
    <<Deprecated('no')>> protected ?string $nick = null,
    int ...$scores
  ) {
    parent::__construct();
  }

  abstract public function speak()[this::CFeed]: string;

  <<__Memoize>>
  final public static async function list<Tr>(inout int $x): Awaitable<vec<Tr>> {
    return $this->class . $this?->static . self::$cache;
  }

  public function renamed(): void = Walks::walk;
}

interface IAnimal extends HasId, HasAge {}

trait Walks {
  require implements IAnimal;
  require class Animal;
  require this as Dog;
}

class Alias = Animal<int>;

enum Suit: string as string {
  use RedSuit, BlackSuit;
  HEARTS = 'h';
  CLASS = 'c';
}

enum class Permission: Rule<mixed> extends Base {
  const type TUser = User;
  Rule<int> Read = new Rule(1);
  abstract Rule<string> Write;
}

class Names {
  public int $type = 1;
  public function class(): int { return $this->type; }
}

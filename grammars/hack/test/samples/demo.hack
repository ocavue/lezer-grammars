/** A tiny web page that lists the open tasks. */
namespace Demo\Tasks;

use namespace HH\Lib\{C, Str, Vec};

enum Priority: int as int {
  LOW = 1;
  HIGH = 10;
}

type Task = shape('title' => string, 'priority' => Priority, ?'owner' => string);

final class TaskList<T as Task> {
  const int LIMIT = 50;

  public function __construct(private vec<T> $tasks = vec[]) {}

  public async function genOwnersAsync(): Awaitable<vec<string>> {
    return await Vec\map_async(
      $this->tasks,
      async $task ==> await fetch_owner($task['owner'] ?? 'nobody'),
    );
  }

  <<__Memoize>>
  public function urgent()[]: vec<T> {
    return Vec\filter($this->tasks, $t ==> $t['priority'] === Priority::HIGH)
      |> Vec\take($$, self::LIMIT);
  }
}

<<__EntryPoint>>
async function main_async(): Awaitable<void> {
  $list = new TaskList(vec[shape('title' => 'Ship it', 'priority' => Priority::HIGH)]);
  $count = C\count($list->urgent());
  $page = <section class="tasks"><h1>{$count} urgent tasks</h1></section>;
  echo await $page->toStringAsync();
  echo "Total: {$count}\n";
}

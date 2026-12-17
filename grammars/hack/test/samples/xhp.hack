<?hh
final xhp class my_card extends x\element implements Renderable {
  category %flow, %phrase:text;
  children (head?, (p | pcdata | x:link)*, %flow+);
  attribute
    string title @required,
    int count = 0 @lateinit,
    enum {'small', 'large'} size = 'small',
    ?Stringish data-id,
    :div;

  protected async function renderAsync(): Awaitable<x\node> {
    $size = $this->:size;
    return
      <div class={$this->:size} id="card-{not code}" {...$this->getAttributes()}>
        <!-- a <comment> with {braces} -->
        Don't stop // not a comment
        <x:my-tag checked={true} />
        {$this->getChildren()}
        <ul>
          {Vec\map($items, $i ==> <li key={$i}>{$i}</li>)}
        </ul>
        {/* a comment */ null}
      </div>;
  }
}

class :old:card extends :x:element {}

function compare(): bool {
  $x = $a <b && $c> $d;
  $y = $a ? <b>yes</b> : <i/>;
  return <br/> is :br && f(<a href="b">c</a>);
}

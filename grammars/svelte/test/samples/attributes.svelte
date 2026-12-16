<input type="text" disabled value={name} />
<a href=https://svelte.dev title='single {quoted}'>link</a>
<div class="card {active ? 'active' : ''}" data-id={id}>card</div>
<div {id} {...rest} {...{ role: 'button' }}>shorthand</div>
<div {@attach tooltip(content)} {@attach (node) => {}}>attach</div>
<img src="a.png" alt="x &amp; y &#169;">
<p title={a > 1 ? "x" : "y"}>compare</p>
<p class=a{b}c>joined</p>
<Button onclick={() => count++} disabled>+1</Button>
<Foo.Bar value={1} />
<svelte:element this={tag} />
<svelte:window onkeydown={handle} />

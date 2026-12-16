<script lang="ts"></script>

{@html '<b>bold</b>'}
{@debug user, count}
{@debug}

{#each boxes as box}
	{@const area = box.width * box.height}
	{@const label: string = `${box.name}: ${area}`}
	{label}
{/each}

{let total = count * 2}
{const message = `total is ${total}`}
<p>{message}</p>

<p>{text.replace('}', ')')}</p>
<p>{/* comment */ value}</p>
<p>{`a ${'}'} b`}</p>
<p>{a / b} {(/x}/).test(s)}</p>

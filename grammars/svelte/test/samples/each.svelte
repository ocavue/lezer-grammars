<script lang="ts"></script>

{#each items as item}
	<li>{item.name}</li>
{/each}

{#each items as item, index (item.id)}
	<li>{index}: {item.name}</li>
{:else}
	<p>No items</p>
{/each}

{#each items as { id, name }, i}
	{id} {name} {i}
{/each}

{#each rows as [first, second]}
	{first}{second}
{/each}

{#each list as string[] as text}
	{text}
{/each}

{#each { length: 3 }, i}
	{i}
{/each}

{#each items as item (item)}
	{item}
{/each}

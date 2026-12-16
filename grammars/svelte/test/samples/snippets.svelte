<script lang="ts" generics="T extends { id: number }">
	let { items }: { items: T[] } = $props()
</script>

{#snippet row(item: T, index = 0)}
	<td>{index}</td>
	<td>{item.id}</td>
{/snippet}

{#snippet pick<U extends string>(value?: U)}
	{value}
{/snippet}

{#snippet empty()}{/snippet}

{@render row(items[0])}
{@render pick?.('x')}

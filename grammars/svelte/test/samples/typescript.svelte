<script lang="ts">
	interface Props {
		name: string
		items?: number[]
	}

	let { name, items = [] }: Props = $props()
	let value = $state<string | null>(null)
</script>

<p>{(value as string).toUpperCase()}</p>
<p>{items.map((n: number) => n * 2)}</p>
<button onclick={(event: MouseEvent) => console.log(event)}>log</button>
{#if value satisfies string}
	{value!}
{/if}

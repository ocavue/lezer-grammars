<script>
	export let name = 'world'
	$: greeting = `Hello ${name}`
</script>

<slot name="header" {greeting} />
<svelte:component this={component} on:done={done} />
<svelte:self depth={depth + 1} />
<svelte:fragment slot="footer">footer</svelte:fragment>
<button on:click>forward</button>

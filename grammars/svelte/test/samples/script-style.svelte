<script module>
	export const prerender = true
</script>

<script>
	import Child from './Child.svelte'

	let count = $state(0)
	const doubled = $derived(count * 2)
	if (count < 1 && doubled > 0) console.log('</div>')
</script>

<Child {count} />

<style>
	p > span {
		color: red;
	}

	:global(body) {
		margin: 0;
	}
</style>

<style lang="scss">
	$color: red;
	p { color: $color; }
</style>

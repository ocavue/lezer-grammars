<script lang="ts">
	import { fade } from 'svelte/transition'

	type Todo = { id: number; text: string; done: boolean }

	let todos = $state<Todo[]>([])
	let text = $state('')
	let remaining = $derived(todos.filter((todo) => !todo.done).length)

	function add() {
		todos.push({ id: Date.now(), text, done: false })
		text = ''
	}
</script>

<svelte:head>
	<title>Todos ({remaining})</title>
</svelte:head>

<form onsubmit={(event) => { event.preventDefault(); add() }}>
	<input bind:value={text} placeholder="What needs to be done?" />
	<button disabled={!text}>Add</button>
</form>

{#if todos.length === 0}
	<p>Nothing to do.</p>
{:else}
	<ul>
		{#each todos as todo (todo.id)}
			<li transition:fade class:done={todo.done}>
				<input type="checkbox" bind:checked={todo.done} />
				{todo.text}
			</li>
		{/each}
	</ul>
{/if}

<style>
	.done {
		opacity: 0.5;
	}
</style>

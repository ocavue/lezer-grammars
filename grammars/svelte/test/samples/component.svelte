<script lang="ts">
	import { fade } from 'svelte/transition'

	type Todo = { id: number; text: string; done: boolean }

	let todos = $state<Todo[]>([])
	let text = $state('')
	let remaining = $derived(todos.filter((t) => !t.done).length)

	function add() {
		todos.push({ id: Date.now(), text, done: false })
		text = ''
	}
</script>

<svelte:head>
	<title>Todos ({remaining})</title>
</svelte:head>

<form onsubmit={(e) => { e.preventDefault(); add() }}>
	<input bind:value={text} placeholder="What needs to be done?" />
	<button disabled={!text}>Add</button>
</form>

{#snippet item(todo: Todo)}
	<label class:done={todo.done}>
		<input type="checkbox" bind:checked={todo.done} />
		{todo.text}
	</label>
{/snippet}

<ul>
	{#each todos as todo (todo.id)}
		<li transition:fade>{@render item(todo)}</li>
	{:else}
		<li>Nothing to do</li>
	{/each}
</ul>

<p>{remaining} of {todos.length} remaining</p>

<style>
	.done {
		text-decoration: line-through;
	}
</style>

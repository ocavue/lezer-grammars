{#if count > 10}
	<p>big</p>
{:else if count < 5}
	<p>small</p>
{:else}
	<p>medium</p>
{/if}

{#if a < b}{a}{/if}

{#key value}
	<div transition:fade>{value}</div>
{/key}

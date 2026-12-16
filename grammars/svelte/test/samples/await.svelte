{#await promise}
	<p>waiting</p>
{:then value}
	<p>{value}</p>
{:catch error}
	<p>{error.message}</p>
{/await}

{#await promise then value}
	{value}
{/await}

{#await promise catch error}
	{error}
{/await}

{#await fetch(url).then((r) => r.json()) then { data }}
	{data}
{/await}

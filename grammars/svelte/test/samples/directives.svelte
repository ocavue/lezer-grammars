<input bind:value={name} bind:this={input} />
<button on:click|once|preventDefault={submit}>go</button>
<div class:active={isActive} class:hidden style:color={color} style:--size="10px">x</div>
<div use:tooltip={{ text: 'hi' }} transition:fade={{ duration: 200 }}>y</div>
<div in:fly|global={{ y: 10 }} out:fade animate:flip>z</div>
<Item let:item>{item}</Item>
<input bind:value={() => value, (v) => (value = v.toLowerCase())} />

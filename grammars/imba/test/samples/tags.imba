tag app-header < header
	<self.large id="top">
		<h1#title.big.{size}> "Title"
		<img src='a.png' alt=name/>
		<ul> for item in items
			<li .active=(item == current) @click.once.prevent=select(item)> item.title
		<input$field type="text" bind=data.name @input.debounce(200ms)=(save!)>
		<button
			# explain the button
			title='Multi line'
			disabled=!ready?
			@click=(do(e)
				open!
				close!)
		> "Click"
		if ready?
			<{kind}-view data=data>
		else
			<> "fragment"
		<svg viewBox="0 0 10 10" xlink:href=url>
		<%card%pill.active [c:red p:2 @hover:4]=on?> <slot name="body">
		<(renderer(1))>
		<div innerHTML=`<b>{html}</b>` route.exact='/home'>

let el = <div.box title="x"> "hi"
let list = [<h1>, <h2>]
let smaller = a < b
let typed = new Map<string, number>()
render <App data={a: 1, b: 2}>, root

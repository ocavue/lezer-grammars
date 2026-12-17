global css @root
	$accent:#ff8800
	--size:10px

css .button, a.link > span@hover
	bg:blue5/50 c:white @hover:gray1 p:2 4px
	bd:1px solid rgb(255 0 0) m:-1px auto
	@focus bxs:0 0 0 2px $accent, inset 0 1px #000/20
	@md@hover .icon d:none
	&.active .label fw:700
	::before content:"\"" d:block
	[role=listitem] ~ p o:0.5
	.grid gtc:repeat(3, 1fr) w:calc(100% - {gap}px)
	.box@not(.x, .y) bg:url(img/a.png) no-repeat
		c@important:red5 # nested comment
		tween:all 200ms ease-in-out

%card p:2 rd:lg
	h2 fs:lg

css @keyframes pulse
	from o:1
	50% o:0.5
	to o:1

tag styled-box
	css d:flex
		.item w:{width}px
	css span c:red
	<self[d:grid g:4 w:>24]>
		<b [x:{x} y:{y}px]>
		css p c:green

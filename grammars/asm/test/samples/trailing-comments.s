	.section	__TEXT,__text,regular,pure_instructions
	.globl	_main                           ## -- Begin function main
_main:                                  ## @main
	nop
	retq                                    ## -- End function
.Lfoo:@ comment after a label
	mov	r0, r1 @comment without a space
	.type	f, @function
	call	proc
	jmp	label
	times 4 db 0
	movq	ptr+0(FP), AX
	mov	eax, dword ptr [ebx]
"quoted sym":
	db	'it''s', 0

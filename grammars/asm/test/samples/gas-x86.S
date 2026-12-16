/*
 * GAS x86-64 with macros and the C preprocessor
 */
#include <linux/linkage.h>
# define ALIGN_SIZE 16
#if defined(__x86_64__) && ALIGN_SIZE > 8
#define FUNC(name) \
        .globl name; \
        .type name, @function
#endif

        .file   "gas.c"
        .section .text.hot, "ax", @progbits
        .cfi_sections .debug_frame
.irp reg, %rbx, %r12
        pushq   \reg
.endr
.macro ZERO reg:req, value=0
        movl    $\value, \reg
        xorq    \reg\()_x, %rax
.endm
.if ALIGN_SIZE == 16
        .balign ALIGN_SIZE, 0x90
.else
        .p2align 3
.endif
SYM_FUNC_START(clear)
        .cfi_startproc
        movq    %fs:40, %rax
        movl    $'a, %eax
        movb    $~0x3, (%rdi)
        imulq   $-1, %rsi, %rdx
        leaq    (,%rsi,8), %rcx
        call    *%rax
        jmp     *0x10(%rax,%rcx,4)
        rep stosb
        rep; movsb
        vpxor   %ymm0, %ymm0, %ymm0
        fldl    %st(1)
        .cfi_endproc
SYM_FUNC_END(clear)
        .set    total, 4 * (8 + 2) | 1
        .equ    mask, ~(ALIGN_SIZE - 1) & 0xff
        .ascii  "tab\there \"quoted\""
        .long   1f - 0b

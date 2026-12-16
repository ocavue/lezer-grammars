// AArch64 GAS with the C preprocessor
#include <asm/linkage.h>
#define STRIDE  16

        .text
        .p2align 2
        .globl  copy
copy:                           // x0 = dst, x1 = src, x2 = count
        stp     x29, x30, [sp, #-16]!
        mov     x29, sp
        cbz     x2, 2f
1:      ldr     q0, [x1], #STRIDE
        str     q0, [x0], #16
        subs    x2, x2, #1
        b.ne    1b
2:      ld1     {v0.4s, v1.4s}, [x1]
        fadd    v0.4s, v0.4s, v1.4s
        mov     w3, v0.s[1]
        adrp    x4, table
        add     x4, x4, :lo12:table
        ldr     w5, [x4, w3, uxtw #2]
        ldp     x29, x30, [sp], #16
        ret

        .section .rodata
table:  .word   1, 2, 3, 4      // lookup table
#ifdef DEBUG
        .asciz  "debug"
#endif

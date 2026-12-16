# Sum an array of 64-bit integers (x86-64, AT&T syntax)
        .section .rodata
message:
        .asciz  "sum = %ld\n"
values:
        .quad   3, 5, 0x1F, -8

        .text
        .globl  main
        .type   main, @function
main:
        pushq   %rbp
        movq    %rsp, %rbp
        subq    $16, %rsp               # local storage
        leaq    values(%rip), %rsi
        xorl    %eax, %eax
        movl    $4, %ecx
.Lloop:
        addq    (%rsi,%rcx,8), %rax     /* indexed load */
        decl    %ecx
        jns     .Lloop
        movq    %rax, -8(%rbp)
        leaq    message(%rip), %rdi
        movq    -8(%rbp), %rsi
        xorl    %eax, %eax
        call    printf@PLT
        movl    $0, %eax
        leave
        ret
        .size   main, .-main

.macro  save_regs first, second
        pushq   \first
        pushq   \second
.endm

        .data
buffer: .fill   64, 1, 0
flags:  .byte   1, 2, 'a'
        .align  8
counter = 10 << 2

# RISC-V 64-bit
        .option nopic
        .attribute arch, "rv64imafdc"
        .text
        .align  1
        .globl  main
main:
        addi    sp, sp, -16
        sd      ra, 8(sp)
        lui     a0, %hi(msg)
        addi    a0, a0, %lo(msg)
        call    puts
1:      auipc   t0, %pcrel_hi(data)
        ld      t1, %pcrel_lo(1b)(t0)
        fadd.d  fa0, fa1, fa2
        li      a7, 93
        ld      ra, 8(sp)
        addi    sp, sp, 16
        ecall
        .section .rodata
msg:    .string "riscv"
data:   .dword  0x1234

@ ARM32 GAS
        .syntax unified
        .arm
        .global add_pair
add_pair:                       @ r0 = a, r1 = b
        push    {r4, lr}
        ldr     r2, =0x1000     @ literal pool
        ldr     r3, [r2, #4]!
        add     r0, r0, r1, lsl #2
        str     r0, [r2], #-4
        ldmia   r2!, {r3-r4}
        pop     {r4, pc}

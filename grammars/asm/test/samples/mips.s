# MIPS32
        .set    noreorder
        .globl  main
        .ent    main
main:
        addiu   $sp, $sp, -32
        sw      $ra, 28($sp)
        la      $a0, greeting
        jal     printf
        nop
        move    $v0, $zero
        lw      $ra, 28($sp)
        jr      $ra
        addiu   $sp, $sp, 32
        .end    main

        .data
greeting:
        .asciiz "mips\n"

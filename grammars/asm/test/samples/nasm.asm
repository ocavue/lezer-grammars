; Hello world for Linux x86-64 (NASM)
%include "macros.inc"
%define SYS_WRITE 1
%define SYS_EXIT 60

%macro print 2
        mov     rax, SYS_WRITE
        mov     rdi, 1
        mov     rsi, %1
        mov     rdx, %2
        syscall
%endmacro

        bits    64
        default rel
        global  _start
        extern  helper

        section .data
msg:    db      "Hello, world!", 10
len     equ     $ - msg
table   dw      1, 2, 3
zeros:  times 16 db 0
answer: equ 42
quoted  db      'single', `back\n`, 0

        section .bss
buf     resb    64

        section .text
_start:
        print   msg, len
        mov     qword [rbp - 8], 0x1F
        lea     rax, [rax + rbx*4 + 8]
        mov     byte [buf], 10h
        mov     eax, 0b101
        cmp     al, 'a'
.local:
        inc     dword [rel counter]
        jnz     .local
        rep     movsb
        lock    xadd [rdi], eax
        vaddps  zmm0{k1}{z}, zmm1, zmm2
%if SYS_EXIT > 0
        mov     rax, SYS_EXIT
%else
        mov     rax, 0
%endif
        xor     edi, edi
        syscall
[section .data]
counter dq      0

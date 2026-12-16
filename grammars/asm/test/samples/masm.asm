; MASM 32-bit example
.386
.model flat, stdcall
option casemap:none

include kernel32.inc
includelib kernel32.lib

ExitProcess PROTO :DWORD

.data
count   DWORD   10
values  WORD    1, 2, 3
text    BYTE    "masm", 0
space   BYTE    16 DUP(?)
result  DWORD   ?

.code
start PROC
        mov     eax, DWORD PTR [count]
        mov     ebx, OFFSET values
        movzx   ecx, WORD PTR [ebx + 2]
@@:
        dec     eax
        jnz     @B
        mov     BYTE PTR space[0], 'x'
        push    0
        call    ExitProcess
start ENDP
END start

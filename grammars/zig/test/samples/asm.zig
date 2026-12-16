pub fn syscall1(number: usize, arg1: usize) usize {
    return asm volatile ("syscall"
        : [ret] "={rax}" (-> usize),
        : [number] "{rax}" (number),
          [arg1] "{rdi}" (arg1),
        : "rcx", "r11"
    );
}

fn nop() void {
    asm volatile ("nop");
}

comptime {
    asm (
        \\.global my_func
        \\my_func:
        \\  ret
    );
}

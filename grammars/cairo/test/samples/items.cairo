pub mod shapes {
    use super::{Point as Origin, axes::*};
    pub(crate) type Row<T, const N: usize> = [T; N];
    pub enum Choice<T> { One: T, Empty }
    pub trait Measure<T> {
        type Unit;
        fn size(self: @T) -> Self::Unit;
    }
    impl Counter of Measure<u32> {
        type Unit = u32;
        fn size(self: @u32) -> u32 { *self }
    }
    extern type Handle;
    extern fn close(h: Handle) implicits(GasBuiltin) nopanic;
}

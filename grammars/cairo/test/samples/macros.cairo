#[cfg(feature: "extra")]
macro double {
    ($x:ident) => { $x + $x };
}
fn log(n: u32) {
    println!("value: {}", double!(n));
}

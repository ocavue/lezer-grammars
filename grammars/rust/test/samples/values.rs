use std::collections::HashMap;

#[derive(Debug, Clone)]
struct Point<T> {
    x: T,
    y: T,
}

enum Shape {
    Circle(f64),
    Rect { w: f64, h: f64 },
}

trait Area {
    fn area(&self) -> f64;
}

impl Area for Shape {
    fn area(&self) -> f64 {
        match self {
            Shape::Circle(r) => 3.14 * r * r,
            Shape::Rect { w, h } => w * h,
        }
    }
}

fn main() {
    let mut map: HashMap<&str, i32> = HashMap::new();
    map.insert("a", 0x1F);
    let s = r#"raw "string""#;
    let c = 'x';
    for (k, v) in &map {
        println!("{k} {v}");
    }
    let f = |n: i32| -> i32 { n + 1 };
    // comment
    /* block */
    let _ = f(1);
}

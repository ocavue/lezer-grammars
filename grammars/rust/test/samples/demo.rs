//! Count word frequencies.
use std::collections::HashMap;
use std::fmt;

#[derive(Debug, Default)]
pub struct Counter<'a> {
    counts: HashMap<&'a str, usize>,
}

impl<'a> Counter<'a> {
    pub fn add(&mut self, text: &'a str) -> &mut Self {
        for word in text.split_whitespace() {
            *self.counts.entry(word).or_insert(0) += 1;
        }
        self
    }

    pub fn top(&self, limit: usize) -> Vec<(&'a str, usize)> {
        let mut pairs: Vec<_> = self.counts.iter().map(|(w, c)| (*w, *c)).collect();
        pairs.sort_by(|a, b| b.1.cmp(&a.1).then(a.0.cmp(b.0)));
        pairs.truncate(limit);
        pairs
    }
}

impl fmt::Display for Counter<'_> {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{} distinct words", self.counts.len())
    }
}

fn main() {
    let mut counter = Counter::default();
    counter.add("the cat and the hat");
    match counter.top(1).first() {
        Some((word, count)) => println!("{word}: {count}"),
        None => eprintln!("no words"),
    }
    assert_eq!(counter.top(3).len(), 3, "expected {} entries", 3_u8);
}

trait Cost {
  price(Self) -> Int
}

struct Ticket {
  cents : Int
}

impl Cost for Ticket with fn price(self) {
  self.cents
}

package main

import (
	"fmt"
	"strings"
)

// Greeter says hello.
type Greeter struct {
	Name string `json:"name"`
}

func (g *Greeter) Greet(times int) string {
	var parts []string
	for i := 0; i < times; i++ {
		parts = append(parts, "hello, "+g.Name)
	}
	return strings.Join(parts, "\n")
}

func main() {
	g := &Greeter{Name: "world"}
	m := map[string]int{"a": 1, "b": 0x2f}
	ch := make(chan int, 1)
	go func() { ch <- len(m) }()
	select {
	case n := <-ch:
		fmt.Println(g.Greet(n), 'x', 1.5e3)
	default:
	}
}

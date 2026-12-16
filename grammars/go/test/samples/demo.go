// Package shapes measures simple shapes.
package shapes

import (
	"errors"
	"fmt"
	"math"
)

var ErrNegative = errors.New("shapes: negative size")

type Shape interface {
	Area() float64
}

type Circle struct {
	Radius float64 `json:"radius"`
}

func (c Circle) Area() float64 {
	return math.Pi * c.Radius * c.Radius
}

// Largest returns the shape with the largest area.
func Largest[S Shape](shapes ...S) (S, error) {
	var best S
	for i, s := range shapes {
		if s.Area() < 0 {
			return best, fmt.Errorf("shape %d: %w", i, ErrNegative)
		}
		if i == 0 || s.Area() > best.Area() {
			best = s
		}
	}
	return best, nil
}

func main() {
	done := make(chan struct{})
	go func() {
		defer close(done)
		c, _ := Largest(Circle{1.5}, Circle{Radius: 2e-1})
		fmt.Printf("%.2f\n", c.Area())
	}()
	<-done
}

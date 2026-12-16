package schema
import (
	str "strings"
	"math"
)
#Config~C: {
	id!: string @json(id)
	label?: str.ToUpper(C.id)
	_hidden: math.Pi
}
items: [string]~(Name, _): {key: Name}
"two words": true
("key" + "2"): null
...

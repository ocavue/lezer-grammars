package deploy

import "strings"

// All services share the same port range.
#Service: {
	name: string
	port: int & >=1024 & <65536
	replicas: *2 | int
	public?: bool
}

services: [...#Service] & [
	{name: "api", port: 8080, public: true},
	{name: "worker", port: 9000},
]

routes: {
	for svc in services if svc.public == true {
		let host = strings.ToLower(svc.name)
		"\(host).example.org": "localhost:\(svc.port)"
	}
}

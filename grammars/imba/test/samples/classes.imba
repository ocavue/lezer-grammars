class Animal
	static count = 0
	#secret = 42
	prop name\string = 'Unknown'
	attr kind
	@observable items = []
	prop tags = new Set

	constructor name, kind = null
		super
		self.name = name

	static def create ...args
		new self(...args)

	def #hidden
		##registry[#secret]

	get age do 1
	set age value
		#secret = value

	def [Symbol.iterator]
		yield self

	$web$ def browser-only
		document.body

class Dog < Animal
	def @near distance, unit # the decorator is the method name
		distance + unit

	def attr name, value do self[name] = value

	def speak
		super + 'woof'
		arguments.length

extend class Dog
	def fetch
		self

extend tag element
	def flash
		flags.add('flash')

abstract class Shape
	declare area\number

export default class Box<T>
	prop value\T
	prop map\Map<string, number[]>

global class Store

const options = {
	get size
		10
	set size value
		log value
	tag: 'div'
	class: yes
	[dynamic]: 1
	'quoted': 2
	short
}

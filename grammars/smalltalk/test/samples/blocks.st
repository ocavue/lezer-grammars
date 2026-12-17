[ :x :y | | z | z := x + y. z abs ] value: 2 value: -5.
[ ready ] whileFalse: [ self wait ].
items do: [ :each | each isNil ifTrue: [ ^ nil ] ].
^ self

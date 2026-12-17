"Summarize the warm days in a week."
| readings threshold warmDays total average report |
readings := #(18 23 27 16 25 28 21).
threshold := 24.
warmDays := readings select: [ :degrees |
    degrees >= threshold ].

total := warmDays
    inject: 0
    into: [ :sum :degrees | sum + degrees ].
average := warmDays isEmpty
    ifTrue: [ 0 ]
    ifFalse: [ total / warmDays size ].

report := String streamContents: [ :out |
    out
        nextPutAll: 'Warm days: ';
        print: warmDays size;
        cr;
        nextPutAll: 'Average: ';
        print: average asFloat ].
Transcript show: report; cr.

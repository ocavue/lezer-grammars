:Namespace Rainfall
    ⍝ Each row holds a week of daily readings.
    readings←3 7⍴0 2 8 1 0 3 4 2 1 0 0 0 6 0 1 2 3 4 5 6 7
    names←'North' 'East' 'West'

    Average←{(+/⍵)÷≢⍵}
    WetDays←{+/0<⍵}
    Describe←{
        0=+/⍵:'Dry week'
        mean←Average ⍵
        'Daily average: ',⍕mean
    }

    ∇ Report data;i;week
      :For i :In ⍳≢data
          week←data[i;]
          ⎕←names[i]
          ⎕←Describe week
          ⎕←'Wet days: ',⍕WetDays week
      :EndFor
    ∇
:EndNamespace

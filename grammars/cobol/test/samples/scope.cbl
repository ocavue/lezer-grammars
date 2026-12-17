Procedure Division.
Rate-Order.
    evaluate true
      when qty > 20
        compute cost rounded = (qty * 1.25) - 2 end-compute
      when other
        if qty = 0
           display "It's empty"
        else
           compute cost = qty * 1.25
        end-if
    end-evaluate.
    if cost > 0 display 'Customer''s cost: ' cost.
    goback.
100.
    if qty = 0 next sentence.
    if cost > 0 next sentence else display "Check" end-if.

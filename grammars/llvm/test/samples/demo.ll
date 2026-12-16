; Clamp a score to the inclusive range [0, 100].
source_filename = "scores"

define i32 @clamp(i32 %score) #0 {
entry:
  %negative = icmp slt i32 %score, 0
  br i1 %negative, label %low, label %check

low:
  br label %done

check:
  %high = icmp sgt i32 %score, 100
  %upper = select i1 %high, i32 100, i32 %score
  br label %done

done:
  %result = phi i32 [ 0, %low ], [ %upper, %check ]
  ret i32 %result
}

attributes #0 = { nounwind }

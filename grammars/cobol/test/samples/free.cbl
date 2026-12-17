>>SOURCE FORMAT IS FREE
*> A copybook supplies the record layout.
copy customer-record.
display function upper-case(customer-name(1:12)) *> Short name
    " customer number " customer-number.
perform print-line 3 times
    stop run.
copy names replacing ==old-name== by ==new-name==.
move
123456 to invoice-id.
>>source format fixed
000100     DISPLAY 123456.
000200 >>SOURCE FORMAT FREE                                             SC1000.1
MOVE
123456 TO A.
if flag = "Y" next
    sentence else display "No".

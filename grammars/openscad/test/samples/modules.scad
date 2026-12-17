module pair() { children(); translate([2,0]) children(); }
!#pair() if ($preview) %square(); else *circle();
intersection_for (a = [0:90:270]) rotate(a) square(3);

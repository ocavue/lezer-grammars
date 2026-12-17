DEFINE FUNCTION fn::fare($zones: int) {
    IF $zones < 1 { RETURN 0; };
    RETURN $zones * 2;
};
FOR $n IN [1, 2] { CREATE quote SET price = fn::fare($n); };

# A named observation.
public type Reading record {
    string name;
    decimal value;
    string unit?;
};

type Result Reading|error|();
const decimal LIMIT = 2.5d;

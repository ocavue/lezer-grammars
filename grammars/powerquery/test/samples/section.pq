[Label = "Words"]
section Words;
shared Title = "Hello";
[Label = "Repeat"] shared Twice = (x) => x & x;
Greeting = Twice(Title);

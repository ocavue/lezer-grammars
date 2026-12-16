safe(items) if forall(item in items, item != "blocked");
?= safe(["a", "b"]);

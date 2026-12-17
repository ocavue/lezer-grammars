function label(string name, int count) returns xml {
    string text = string `Hello ${name}: ${count + 1}`;
    return xml `<label>${text}</label>`;
}

import ballerina/http;

function fetch(http:Client endpoint) returns json|error {
    // Read the response in another strand.
    future<json|error> pending = start endpoint->get("/items");
    return wait pending;
}

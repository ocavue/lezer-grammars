<?php

namespace App;

function greet(string $name): string {
    return "Hello, $name";
}

echo greet('world');

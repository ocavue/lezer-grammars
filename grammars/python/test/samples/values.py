# A typical module
import os
from dataclasses import dataclass

PORT = 3306
name = f"user-{PORT}"


@dataclass
class Server:
    port: int

    async def start(self, *args, **kwargs):
        text = await read("config.json")
        return [x.strip() for x in text.split(",") if x]


def add(a, b=1):
    if a > b:
        return a
    elif a == b:
        return lambda: a ** 2
    for x in range(3):
        print(x)
    return a + b

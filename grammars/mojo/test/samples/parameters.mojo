comptime width = 4

@always_inline
def repeat[n: Int](value: Int) -> Int:
    return value * n

def main():
    print(repeat[width](7))

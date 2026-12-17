def toggle(value: Int) raises -> Int:
    match value:
        case 0:
            return 1
        case 1:
            return value ^ 1
        case _:
            raise Error("expected a bit")

def main():
    try:
        print(toggle(0))
    except err:
        print(err)

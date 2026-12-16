package demo;

import java.util.List;

public class Greeter {
    private final String name;
    private int count = 0x1F;

    public Greeter(String name) {
        this.name = name;
    }

    // Returns a greeting.
    public String greet(List<String> others) {
        count++;
        return "Hello, " + name + " and " + others.size() + " others";
    }
}

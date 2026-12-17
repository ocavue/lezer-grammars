using GLib;

public class Tally : Object {
    public int total { get; private set; default = 0; }
    public signal void changed (int count);

    public void add (int amount) {
        if (amount <= 0)
            return;

        total += amount;
        changed (total);
    }
}

void main (string[] args) {
    var tally = new Tally ();
    tally.changed.connect ((count) => {
        stdout.printf (@"Total: $count\n");
    });

    for (int i = 1; i < args.length; i++) {
        tally.add (int.parse (args[i]));
    }
}

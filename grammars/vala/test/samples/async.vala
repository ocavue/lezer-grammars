class BufferStore {
    private int[,] cells = new int[2, 2];

    public void set (int key, int amount) {
        cells[key, 0] = amount;
    }

    public async int get (int key) {
        Idle.add (get.callback);
        yield;
        return cells[key, 0];
    }
}

package txn_pkg;
  import uvm_pkg::*;

  typedef class driver;
  typedef enum logic [1:0] {IDLE, READ, WRITE} op_e;
  typedef struct packed {
    logic [7:0] addr;
    logic [31:0] data;
  } req_t;
  typedef logic [7:0] byte_t;

  virtual class base_item;
    pure virtual function void print();
    pure virtual task run(input int cycles);
  endclass

  interface class Comparable #(type T = int);
    pure virtual function bit equals(T other);
  endclass

  class packet extends base_item implements Comparable#(packet);
    rand bit [7:0] addr;
    randc bit [3:0] id;
    rand op_e op;
    local int count;
    protected static int total = 0;
    const string name;
    virtual bus_if.mon vif;
    virtual interface bus_if vif2;
    mailbox #(packet) mbx = new();
    semaphore sem;
    int queue[$];
    int assoc[string];
    int dyn[];

    constraint c_addr {
      addr inside {[8'h10:8'h1F], 8'hFF};
      op dist {IDLE := 1, READ :/ 4, WRITE := 4};
      if (op == IDLE) addr == 0;
      solve op before addr;
      foreach (dyn[i]) dyn[i] < 10;
      soft id != 0;
      unique {addr, id};
    }

    extern constraint c_ext;
    extern function new(string name = "packet");
    extern virtual task drive();

    function void print();
      $display("addr=%h op=%s", addr, op.name());
    endfunction : print

    virtual function bit equals(packet other);
      return this.addr == other.addr && super.equals(other);
    endfunction

    static function int get_total();
      return total;
    endfunction

    task automatic wait_cycles(int n);
      repeat (n) @(posedge vif.clk);
    endtask

    covergroup cg_addr @(posedge vif.clk);
      option.per_instance = 1;
      cp_addr: coverpoint addr {
        bins low = {[0:127]};
        bins high[4] = {[128:255]};
        illegal_bins bad = {8'hFF};
        bins others = default;
        wildcard bins odd = {8'b???????1};
      }
      cp_op: coverpoint op;
      cross cp_addr, cp_op;
    endgroup

    covergroup cg_sample with function sample(bit [7:0] v);
      coverpoint v;
    endgroup
  endclass : packet

  function packet::new(string name = "packet");
    super.new();
    this.name = name;
  endfunction

  task packet::drive();
    packet p = new;
    if (!p.randomize() with { addr < 8'h20; op != IDLE; })
      `uvm_error("RAND", "failed")
    mbx.put(p);
    queue.push_back(1);
    p.addr = queue.pop_front();
    assoc["key"] = p.count;
  endtask

  class driver #(type REQ = packet, int N = 4) extends uvm_driver #(REQ);
    `uvm_component_param_utils(driver #(REQ, N))
    function new(string name, uvm_component parent);
      super.new(name, parent);
    endfunction
  endclass
endpackage : txn_pkg

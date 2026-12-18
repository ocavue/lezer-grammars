interface bus_if #(parameter int W = 8) (input logic clk);
  logic [W-1:0] data;
  logic valid, ready;

  modport master (output data, valid, input ready, import task send(input logic [W-1:0] d));
  modport slave (input data, valid, output ready, export function bit busy());
  modport mon (input data, valid, ready);

  clocking cb @(posedge clk);
    input ready;
    output data, valid;
  endclocking

  task send(input logic [W-1:0] d);
    data <= d;
    valid <= 1'b1;
    @(posedge clk iff ready);
    valid <= 1'b0;
  endtask
endinterface : bus_if

package dpi_pkg;
  import "DPI-C" function int c_add(input int a, input int b);
  import "DPI-C" context task c_wait(int n);
  import "DPI-C" pure function real c_sin(real x);
  import "DPI-C" c_name = function void sv_name();
  export "DPI-C" function sv_add;
  export "DPI-C" task sv_task;
  function int sv_add(int a, int b); return a + b; endfunction
  task sv_task(); endtask
  parameter int unsigned DEPTH = 4;
  typedef union packed { logic [31:0] w; logic [3:0][7:0] b; } word_u;
  typedef union tagged { void Invalid; int Valid; } maybe_t;
endpackage

program automatic test (bus_if.master bus);
  import dpi_pkg::c_add, dpi_pkg::DEPTH;
  virtual bus_if #(8) vif;
  initial begin
    vif = bus;
    bus.send(8'h42);
    $display("%0d", dpi_pkg::c_add(1, 2));
  end
endprogram

extern module ext_mod (input a, output b);
extern program ext_prog;

module nettypes;
  nettype real voltage;
  interconnect bus_w;
  wire (strong0, weak1) w1 = 1'b0;
  trireg (large) #(0, 0, 50) cap;
  supply0 gnd;
  supply1 vdd;
  wand wa;
  uwire uw;
  var logic v;
  chandle h;
  event ev;
  struct { int a; shortint b; longint c; } s;
  enum { RED = 1, GREEN, BLUE } color;
  alias a_net = b_net;
endmodule

config cfg;
  design work.top;
  default liblist work lib1;
  instance top.u1 use lib1.leaf;
  cell sub liblist lib2;
endconfig

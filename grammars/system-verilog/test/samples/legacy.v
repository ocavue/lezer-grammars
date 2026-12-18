// Verilog-2005
`timescale 1ns/10ps

primitive mux_udp (out, sel, a, b);
  output out;
  input sel, a, b;
  table
    // sel a b : out
       0   1 ? : 1;
       0   0 ? : 0;
       1   ? 1 : 1;
       1   ? 0 : 0;
       x   0 0 : 0;
  endtable
endprimitive

primitive dff_udp (q, d, clk);
  output reg q;
  input d, clk;
  initial q = 1'b0;
  table
    // d clk : q : q+
       0 (01) : ? : 0;
       1 (01) : ? : 1;
       ? (1?) : ? : -;
       * ?    : ? : -;
       ? r    : ? : 1;
  endtable
endprimitive

module counter (clk, reset, count);
  parameter WIDTH = 4;
  input clk, reset;
  output [WIDTH-1:0] count;
  reg [WIDTH-1:0] count;
  integer k;

  always @(posedge clk or posedge reset)
    if (reset)
      count <= 0;
    else
      count <= count + 1;

  specify
    specparam tRise = 1.2, tFall = 1.5;
    (clk => count) = (tRise, tFall);
    (reset *> count) = 2;
    if (reset) (clk +=> count) = 1;
    ifnone (clk => count) = 3;
    $setup(reset, posedge clk, 1);
    $setuphold(posedge clk, reset, 1, 1, notifier);
    $width(posedge clk, 5);
  endspecify

  task display_count;
    input [WIDTH-1:0] value;
    begin
      $display("count = %d", value);
      $fwrite(32'h8000_0002, "%b\n", value);
    end
  endtask

  initial begin
    $dumpfile("counter.vcd");
    $dumpvars(0, counter);
    for (k = 0; k < 4; k = k + 1) begin
      #10 display_count(count);
    end
    $monitor("%t %d", $time, count);
  end

  pullup (weak1) p1 (net1);
  nmos #(1) n1 (out, data, ctrl);
  wire #(2, 3) slow = fast;
endmodule

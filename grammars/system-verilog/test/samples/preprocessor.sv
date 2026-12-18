`ifndef CORE_SVH
`define CORE_SVH

`include "defines.svh"
`include <uvm_macros.svh>
`timescale 1ns/1ps
`default_nettype none
`resetall

`define WIDTH 32
`define MAX(a, b) ((a) > (b) ? (a) : (b))
`define MSG(name) `"Hello name, see http://example.com`"
`define CAT(a, b) a``_``b
`define ESC `"a `\`"quoted`\`" text`"
`define REG(name, rst = 0) \
  always_ff @(posedge clk) begin \
    if (!rst_n) name <= rst; \
  end
`define EMPTY
`define WITH_COMMENT 1 // the value

module pre #(parameter int W = `WIDTH) (
  input logic [`WIDTH-1:0] a,
`ifdef HAS_B
  input logic [`WIDTH-1:0] b,
`elsif HAS_C
  input logic c,
`else
  input logic d,
`endif
  output logic [`MAX(4, 8)-1:0] y
);
  `REG(q, 1)
  assign y = `MAX(a, 4'h3) + `CAT(x, y);
  `ifdef DEBUG initial $display("debug"); `endif
  initial `uvm_info("PRE", $sformatf("w=%0d", `WIDTH), UVM_LOW)
  localparam string FILE = `__FILE__;
  localparam int LINE = `__LINE__;
endmodule

`undef WIDTH
`pragma protect begin
`celldefine
module cell_lib; endmodule
`endcelldefine
`begin_keywords "1800-2017"
`end_keywords
`line 10 "file.sv" 0
`unconnected_drive pull1
`nounconnected_drive
`endif // CORE_SVH

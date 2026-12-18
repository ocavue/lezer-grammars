module broken (input logic clk);
  logic [7:0] a = 8'hFF;
  always_ff @(posedge clk) begin
    a <= a + 1;
  endcase
  assign b = (a + ;
  assign c = a;
  initial $display("unterminated);
  initial $display("ok");
  end
  wire w = 'q;
  wire v = 1'b0;
  initial begin : named
    a = 1;
  end : named
  ) stray paren;
  assign d = a & b;
endmodule

endclass
module after; endmodule

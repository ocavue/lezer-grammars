module top (
  input wire clk_i,
  input wire rst_ni,
  interface.master bus,
  output logic [3:0] led_o
);
  import pkg::*;

  wire [7:0] data;
  logic valid = 1'b0;
  tri1 pulled;

  counter #(.WIDTH(8), .STEP(2)) u_counter (
    .clk_i,
    .rst_ni (rst_ni),
    .count_o(data),
    .unused ()
  );

  (* keep = "true", dont_touch *) wire kept;
  (* full_case *)
  sub u_sub (.*);
  and g1 (out, a, b), g2 (out2, c, d);
  buf #(1, 2) b1 (y, x);

  genvar i;
  generate
    for (i = 0; i < 4; i++) begin : gen_led
      assign led_o[i] = data[i*2+:2] != 2'b00;
    end
    if (WIDTH > 8) begin : gen_wide
      wide_mod m ();
    end else begin : gen_narrow
      narrow_mod m ();
    end
  endgenerate

  for (genvar j = 0; j < 2; j++) begin : gen_loop
    always_comb data_q[j] = data[j];
  end

  always @(*) begin
    case (data[1:0])
      2'b00: valid = 1'b1;
      2'b01, 2'b10: valid = 1'b0;
      default: valid = 1'bx;
    endcase
  end

  always @( * ) y = a + (* mark *) b;
  always @* casez (sel)
    4'b1???: y = a;
    4'b01??: y = b;
    default: y = '0;
  endcase

  initial begin
    #10 clk = ~clk;
    #(PERIOD / 2) rst = 1;
    @(negedge clk);
    wait (done == 1'b1);
    repeat (3) @(posedge clk);
    forever #5 clk = !clk;
  end

  always_latch if (en) q <= d;

  assign #(1:2:3, 4) delayed = data;
  assign {carry, sum} = a + b + cin;
  assign y = sel ? a : b;
  assign z = data[7 -: 4] & mask[0 +: 4];
endmodule

macromodule old_style (a, b);
  input a;
  output b;
  assign b = a;
endmodule

module bind_example;
  bind cpu cpu_checker chk (.clk(clk), .pc(pc));
  defparam u_counter.WIDTH = 16;
endmodule

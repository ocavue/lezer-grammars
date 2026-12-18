module checker_top (input logic clk, rst_n, req, gnt, ack);
  default clocking cb @(posedge clk);
    default input #1step output #2;
    input req, gnt;
    output ack;
  endclocking

  clocking mon_cb @(negedge clk);
    input #0 data = top.data;
  endclocking

  default disable iff (!rst_n);

  sequence s_req;
    req ##1 gnt;
  endsequence

  sequence s_burst(int n);
    req [*1:$] ##[1:3] gnt [=2] ##1 ack [->1];
  endsequence

  property p_handshake;
    @(posedge clk) disable iff (!rst_n)
      req |=> gnt ##[0:2] ack;
  endproperty : p_handshake

  property p_until(a, b);
    a |-> (a until_with b) and not (b throughout s_req) or (s_req within s_burst(2));
  endproperty

  a_handshake: assert property (p_handshake)
    else $error("handshake failed");
  c_burst: cover property (@(posedge clk) s_burst(4));
  m_req: assume property (@(posedge clk) req |-> ##1 !req);
  cover sequence (@(posedge clk) s_req);
  restrict property (@(posedge clk) !ack);

  always_comb begin
    assert (req || !gnt) else $fatal(1, "gnt without req");
    a_final: assert final (req == 0);
    assume #0 (ack == 0);
  end

  initial begin
    expect (@(posedge clk) req ##1 gnt) else $warning("no gnt");
  end

  property p_impl;
    @(posedge clk) req #-# gnt implies ack iff req;
  endproperty

  let max(a, b) = (a > b) ? a : b;
endmodule

checker req_checker (logic clk, logic req);
  default clocking @(posedge clk); endclocking
  a1: assert property (req |-> s_eventually !req);
endchecker

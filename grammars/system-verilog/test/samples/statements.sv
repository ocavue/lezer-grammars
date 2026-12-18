module statements;
  int a, b, i;
  int arr[10];

  initial begin : main
    for (int k = 0; k < 10; k++) arr[k] = k;
    foreach (arr[j]) begin
      if (arr[j] == 3) continue;
      else if (arr[j] > 8) break;
    end
    while (a < 10) a += 2;
    do b--; while (b > 0);
    repeat (4) a <<= 1;
    a >>>= 1;
    b = a ** 2 % 3;
    b = a === b ? a !== b : a ==? b;
    b = &a | ~^b ^ ~&a;
    b = !a && (b || a);
    b = a inside {1, 2, [5:7]};

    unique case (a)
      0, 1: b = 0;
      default: ;
    endcase

    priority casex (b)
      4'b1x0z: a = 1;
    endcase

    case (a) inside
      [0:3]: b = 1;
      default b = 2;
    endcase

    randcase
      3: a = 1;
      1: a = 2;
    endcase

    fork
      #10 a = 1;
      begin
        #5 b = 2;
      end
    join

    fork : workers
      task1();
    join_any

    fork : spawn
      task2();
    join_none : spawn
    wait fork;
    disable fork;
    disable main;

    -> ev;
    ->> #1 ev2;
    @ev;
    a = #5 b;
    a <= @(posedge clk) b;
    assign a = b;
    deassign a;
    force a = 1;
    release a;
    return;
  end : main

  function automatic int sum(input int x[], output int y, ref int z, inout w);
    int total = 0;
    foreach (x[n]) total += x[n];
    return total;
  endfunction

  function [7:0] legacy;
    input [7:0] v;
    begin
      legacy = v + 1;
    end
  endfunction

  task automatic go(input int n, const ref int r);
    randsequence (main)
      main : first second;
      first : { a = 1; } | { a = 2; };
      second : repeat (2) first;
    endsequence
  endtask

  initial begin
    std::randomize(a) with { a > 0; };
    $display("%0d", sum('{1, 2}, a, b, i));
    void'(std::randomize(b));
    a = b.sum() with (item * 2);
    a = arr.find_first_index(x) with (x > 3)[0];
    {>>{a, b}} = 64'h0;
    a = {<<8{b}};
    a = {4{1'b1}};
    $finish(0);
  end

  final $display("done");
endmodule

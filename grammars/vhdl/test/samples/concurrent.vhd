architecture rtl of datapath is
  signal sel     : std_logic_vector(1 downto 0);
  signal a, b, y : std_logic;
begin
  y <= a when sel = "00" else
       b when sel = "01" else
       '0';

  with sel select
    y <= a   when "00",
         b   when "01" | "10",
         'X' when others;

  with sel select? y <= a when "1-", b when others;

  guarded_block : block (enable = '1') is
    signal local : std_logic;
  begin
    local <= guarded a;
  end block guarded_block;

  plain : block
  begin
  end block;

  lanes : for i in 0 to LANES - 1 generate
    signal tmp : std_logic;
  begin
    tmp    <= din(i) xor key(i);
    dout(i) <= tmp;
  end generate lanes;

  simple : for i in data'range generate
    q(i) <= not d(i);
  end generate;

  optional : if USE_FIFO generate
    fifo_inst : entity work.fifo port map (clk => clk, din => din, dout => dout);
  elsif USE_REG generate
    reg_inst : entity work.reg port map (clk, din, dout);
  else generate
    dout <= din;
  end generate optional;

  width_select : case WIDTH generate
    when 8 =>
      narrow : entity work.core8 port map (clk => clk);
    when 16 | 32 =>
      wide : entity work.core32 port map (clk => clk);
    when others =>
      assert false report "unsupported width" severity failure;
  end generate width_select;

  check : assert not (a = '1' and b = '1') report "conflict";
  postponed assert a /= 'U';
  call : log_value(y);
end architecture rtl;

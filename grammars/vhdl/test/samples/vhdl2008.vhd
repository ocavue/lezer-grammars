library ieee;
context ieee.ieee_std_context;

entity testbench is
end entity testbench;

architecture sim of testbench is
  alias dut_state is << signal .testbench.dut.state : state_t >>;
  alias dut_count is << variable ^.dut.proc.count : natural >>;
  alias rom_data is << constant @work.rom_pkg.contents : rom_t >>;

  type matrix_t is array (natural range <>, natural range <>) of std_logic;
  subtype row_t is std_logic_vector;
  type bus_array is array (natural range <>) of std_logic_vector;
  subtype word_bus is bus_array(open)(31 downto 0);
  signal flags : std_logic_vector(3 downto 0);
begin
  stimulus : process
    variable ok : boolean;
  begin
    ok := (a ?= b) and (a ?/= c) and (a ?< b) and (a ?<= b) and (a ?> b) and (a ?>= b);
    if ?? flags(0) then
      flags <= force "1111";
      wait for 1 ns;
      flags <= release;
    end if;
    dut_state <= force IDLE;
    report to_string(dut_count) & " ticks" severity note;
    flags <= (0 => '1', 3 downto 2 => "10", others => '0');
    std.env.stop;
    wait;
  end process stimulus;

  /* VHDL-2008 permits
     /* nested-looking text */
  -- psl assert always (req -> next ack) @rising_edge(clk);
  dut : entity work.engine
    generic map (WIDTH => 8)
    port map (
      clk   => clk,
      flags => flags(3 downto 0),
      inst  => to_unsigned(5, 8),
      busy  => open
    );
end architecture sim;

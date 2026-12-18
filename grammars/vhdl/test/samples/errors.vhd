entity fixed is
  port (clk : in std_logic);
end entity fixed;

architecture rtl of fixed is
  signal s : std_logic
  signal t : std_logic;
begin
  s <= t and;
  t <= s and s;
  p : process (clk)
  begin
    if rising_edge(clk) then
      s <= t
    end if;
    if rising_edge(clk) then
      s <= t;
    end if;
    x := "unterminated;
    x := "terminated";
    c := 'ab';
    c := 'a';
    loop
      wait;
    end;
  end process p;
end architecture rtl;

package p is
  constant c : integer := 16#FF;
  constant d : integer := 16#FF#;
  type r is record
    a : bit
  end record;
end package;

entity broken is
  port (clk : in std_logic
end entity broken;
entity fixed_again is
  port (clk : in std_logic);
end entity fixed_again;

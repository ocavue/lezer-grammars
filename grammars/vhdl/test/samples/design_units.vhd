library ieee, work;
use ieee.std_logic_1164.all;

context project_context is
  library ieee;
  use ieee.std_logic_1164.all;
  use ieee.numeric_std.all;
end context project_context;

context work.project_context;

ENTITY Full_Adder IS
  PORT (a, b, cin : IN BIT; s, cout : OUT BIT);
END Full_Adder;

ARCHITECTURE Dataflow OF Full_Adder IS
BEGIN
  s    <= a XOR b XOR cin;
  cout <= (a AND b) OR (cin AND (a XOR b));
END ARCHITECTURE;

entity monitor is
  port (clk : in bit);
begin
  check : assert clk = '0' or clk = '1' report "bad clock" severity note;
end entity;

entity top is
end;

architecture structure of top is
  component full_adder is
    port (a, b, cin : in bit; s, cout : out bit);
  end component full_adder;

  component half_adder
    generic (DELAY : time := 1 ns);
    port (a, b : in bit; s, c : out bit);
  end component;

  for u2 : half_adder use entity work.half_adder(rtl);
  for all : full_adder use entity work.full_adder(dataflow);
  end for;

  signal x, y, z, sum, carry : bit;
begin
  u1 : full_adder port map (a => x, b => y, cin => z, s => sum, cout => carry);
  u2 : component half_adder
    generic map (DELAY => 2 ns)
    port map (x, y, open, open);
  u3 : entity work.full_adder(dataflow)
    port map (a => x, b => y, cin => '0', s => open, cout => open);
  u4 : configuration work.adder_cfg
    port map (x, y, z, sum, carry);
end architecture structure;

configuration top_cfg of top is
  for structure
    for u1 : full_adder
      use entity work.full_adder(dataflow);
    end for;
    for others : half_adder
      use configuration work.half_cfg
        generic map (DELAY => 3 ns);
    end for;
  end for;
end configuration top_cfg;

configuration empty_cfg of top is
  use work.all;
  for structure
  end for;
end;

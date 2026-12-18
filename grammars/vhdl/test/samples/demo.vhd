library ieee;
use ieee.std_logic_1164.all;
use ieee.numeric_std.all;

-- A counter that wraps at a generic limit.
entity counter is
  generic (
    WIDTH : positive := 8;
    LIMIT : natural  := 200
  );
  port (
    clk   : in  std_logic;
    rst   : in  std_logic;
    en    : in  std_logic;
    count : out unsigned(WIDTH - 1 downto 0);
    wrap  : out std_logic
  );
end entity counter;

architecture rtl of counter is
  signal value : unsigned(WIDTH - 1 downto 0) := (others => '0');
begin
  tick : process (clk) is
  begin
    if rising_edge(clk) then
      wrap <= '0';
      if rst = '1' then
        value <= (others => '0');
      elsif en = '1' then
        if value = LIMIT - 1 then
          value <= (others => '0');
          wrap  <= '1';
        else
          value <= value + 1;
        end if;
      end if;
    end if;
  end process tick;

  count <= value;
end architecture rtl;

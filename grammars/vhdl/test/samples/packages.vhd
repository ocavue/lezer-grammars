library ieee;
use ieee.std_logic_1164.all;

package util_pkg is
  constant BUS_WIDTH : natural := 32;

  type state_t is (IDLE, LOAD, RUN, DONE);
  type word_array is array (natural range <>) of std_logic_vector(BUS_WIDTH - 1 downto 0);
  subtype byte is std_logic_vector(7 downto 0);

  type packet_t is record
    valid   : std_logic;
    addr, len : natural;
    payload : word_array(0 to 15);
  end record packet_t;

  type resistance is range 0 to 1e9
    units
      ohm;
      kohm = 1000 ohm;
      mohm = 1000 kohm;
    end units resistance;

  type counter_t is protected
    procedure increment (step : natural := 1);
    impure function value return natural;
  end protected counter_t;

  function log2 (n : positive) return natural;
  function "+" (l, r : packet_t) return packet_t;
  procedure reset (signal p : out packet_t);

  alias word is std_logic_vector(BUS_WIDTH - 1 downto 0);
  alias "and" is ieee.std_logic_1164."and" [std_logic, std_logic return std_logic];

  attribute keep : boolean;
  shared variable counter : counter_t;
  file log_file : text open write_mode is "out.log";
end package util_pkg;

package body util_pkg is
  type counter_t is protected body
    variable count : natural := 0;

    procedure increment (step : natural := 1) is
    begin
      count := count + step;
    end procedure increment;

    impure function value return natural is
    begin
      return count;
    end function value;
  end protected body counter_t;

  function log2 (n : positive) return natural is
    variable result : natural := 0;
    variable rest   : natural := n - 1;
  begin
    while rest > 0 loop
      rest   := rest / 2;
      result := result + 1;
    end loop;
    return result;
  end function log2;

  function "+" (l, r : packet_t) return packet_t is
  begin
    return (valid => l.valid or r.valid, addr => l.addr, len => l.len + r.len,
            payload => l.payload);
  end function "+";

  pure function is_zero (v : std_logic_vector) return boolean is
  begin
    return v = (v'range => '0');
  end;

  procedure reset (signal p : out packet_t) is
  begin
    p.valid <= '0';
  end procedure;
end package body util_pkg;

package fifo_pkg is
  generic (
    type element_t;
    DEPTH : positive;
    function to_string (x : element_t) return string is <>
  );
  type storage_t is array (0 to DEPTH - 1) of element_t;
end package;

package int_fifo_pkg is new work.fifo_pkg
  generic map (element_t => integer, DEPTH => 16, to_string => integer'image);

architecture generics of demo is
  function generic_max
    generic (type t; function ">" (a, b : t) return boolean is <>)
    parameter (a, b : t) return t is
  begin
    if a > b then
      return a;
    else
      return b;
    end if;
  end function generic_max;

  function int_max is new generic_max generic map (t => integer);
begin
end architecture generics;

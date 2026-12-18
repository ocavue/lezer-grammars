architecture literals of demo is
  constant DEC      : integer := 1_000_000;
  constant REAL_NUM : real    := 3.141_592;
  constant SCI      : real    := 6.02E+23;
  constant SMALL    : real    := 1.0e-9;
  constant HEX      : integer := 16#FF#;
  constant BIN      : integer := 2#1010_1010#;
  constant OCT      : integer := 8#777#E2;
  constant FRAC     : real    := 16#F.F#E+1;
  constant BITS     : std_logic_vector(7 downto 0) := B"1010_1010";
  constant HEXBITS  : std_logic_vector(7 downto 0) := x"FF";
  constant OCTBITS  : std_logic_vector(8 downto 0) := O"777";
  constant SIZED    : std_logic_vector(7 downto 0) := 8x"A";
  constant DECBITS  : std_logic_vector(7 downto 0) := 8D"255";
  constant SIGNED_X : std_logic_vector(7 downto 0) := 8SX"F";
  constant UNSIGNED : std_logic_vector(7 downto 0) := 8UB"101";
  constant META     : std_logic_vector(3 downto 0) := "UX-Z";
  constant QUOTED   : string := "say ""hello""";
  constant EMPTY    : string := "";
  constant CHAR_A   : character := 'a';
  constant CHAR_Q   : character := ''';
  constant CHAR_SP  : character := ' ';
  constant CHAR_DQ  : character := '"';
  constant DELAY    : time := 10 ns;
  constant PERIOD   : time := 2.5 us;
  signal \extended name\ : bit;
  signal \with \\ backslash\ : bit;
  signal Mixed_Case_9 : BIT;
begin
  lengths : process (clk)
    variable n : natural;
  begin
    if clk'event and clk = '1' then
      n := data'length;
      n := data'high - data'low;
      for i in data'range loop
        n := n + 1;
      end loop;
      for i in data'reverse_range loop
        n := n + 1;
      end loop;
      x <= std_logic_vector'("0101");
      y <= unsigned'(x"0F");
      z <= character'('a');
      w <= t'('0', '1');
      v <= arr(3)'length;
      u <= rec.field'image(rec.field);
      q <= '1' when s = 'Z' else '0';
      r <= \extended name\;
    end if;
  end process lengths;

  /* VHDL-2008 block comment
     spanning lines */
  out1 <= a and b; -- trailing comment
  out2 <= a /* inline */ or b;
end architecture literals;

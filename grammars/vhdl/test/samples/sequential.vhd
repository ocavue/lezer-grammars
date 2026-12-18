architecture behavior of sequencer is
  signal state, next_state : state_t;
begin
  fsm : process (all)
    variable retries : natural range 0 to 7 := 0;
  begin
    next_state <= state;
    case state is
      when IDLE =>
        if start = '1' then
          next_state <= LOAD;
        end if;
      when LOAD | RUN =>
        null;
      when DONE =>
        next_state <= IDLE;
      when others =>
        report "unexpected state " & state_t'image(state) severity failure;
    end case;

    case? sel is
      when "1--" => grant <= "100";
      when "01-" => grant <= "010";
      when others => grant <= "000";
    end case?;

    outer : for i in 0 to 7 loop
      inner : for j in i downto 0 loop
        next outer when matrix(i)(j) = '0';
        exit inner when j = 3;
        acc := acc + matrix(i)(j);
      end loop inner;
    end loop outer;

    while retries < 7 loop
      retries := retries + 1;
    end loop;

    loop
      wait until rising_edge(clk);
      exit when ready = '1';
    end loop;

    wait for 10 ns;
    wait on a, b until c = '1' for 1 us;
    assert ready = '1' report "timeout" severity error;
    data <= transport x after 5 ns;
    data <= reject 2 ns inertial x after 5 ns;
    data <= '0', '1' after 10 ns, '0' after 20 ns;
    result := a when sel = '1' else b;
    (carry, sum) := ('0' & a) + b;
    return;
  end process fsm;

  clocked : process
  begin
    wait until clk = '1';
    if rst then
      count <= 0;
    elsif ?? enable then
      count <= count + 1;
    else
      null;
    end if;
  end process;

  POSTPONED PROCESS (clk) IS
  BEGIN
    REPORT "edge";
  END POSTPONED PROCESS;
end architecture behavior;

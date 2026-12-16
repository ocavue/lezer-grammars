contract Literals {
    uint256 a = 1;
    uint256 b = 1_000_000;
    uint256 c = 0x1f_ff;
    uint256 d = 1e18;
    uint256 e = 2.5e-3 ether;
    uint256 f = .5 ether;
    uint256 g = 1 wei + 2 gwei + 3 ether;
    uint256 h = 1 seconds + 2 minutes + 3 hours + 4 days + 5 weeks;
    address i = 0xdCad3a6d3569DF655070DEd06cb7A1b2Ccd1D3AF;
    string j = "double \"quoted\"\n";
    string k = 'single \'quoted\'';
    string l = unicode"Hello 😃";
    string m = "split " "string";
    bytes n = hex"00ff";
    bytes o = hex'00_ff' hex"aa";
    bool p = true;
    bool q = false;
    int8 r = -128;
    bytes1 s = 0x01;
    bytes32 t = "abc";
    fixed128x18 u;
    ufixed v;
    int w;
}

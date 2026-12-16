contract Expressions {
    function run(uint256 x, bytes calldata data) external payable returns (uint256) {
        uint256 y = x ** 2 ** 3;
        y = x << 2 | x >> 1 & 0xff ^ ~x;
        y = x > 1 ? x : y >>> 1;
        bool b = !(x == y) && x != 0 || x <= y && x >= 1;
        y += 1;
        y <<= 2;
        y = -x + y - x * y / 2 % 3;
        y = ++x + x-- - --x;
        bytes memory slice = data[1:3];
        slice = data[:4];
        slice = data[4:];
        address payable to = payable(msg.sender);
        (bool ok, ) = to.call{value: 1 ether, gas: 2300}("");
        bytes memory encoded = abi.encode(x, y, address(this));
        (uint256 p, bool q) = abi.decode(encoded, (uint256, bool));
        uint256[3] memory fixedArray = [uint256(1), 2, 3];
        Point memory point = Point({x: 1, y: 2});
        Token token = new Token{salt: bytes32(0)}("name", 18);
        uint256 max = type(uint256).max;
        bytes4 id = type(IToken).interfaceId;
        bytes4 selector = this.run.selector;
        string memory joined = string.concat("a", "b");
        bytes memory both = bytes.concat(data, hex"00");
        super.run(x, data);
        f({a: 1, b: "two"});
        delete point.x;
        f{ // gas
            value: 1}(x);
        f{/*v*/value: 1}(x);
        bool z = 0.hasZeroByte();
        return x;
    }
}

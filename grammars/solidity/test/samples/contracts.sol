abstract contract Base {
    function value() public view virtual returns (uint256);
}

interface IToken {
    function transfer(address to, uint256 amount) external returns (bool);
    event Transfer(address indexed from, address indexed to, uint256 value) anonymous;
}

library Lib {
    function twice(uint256 x) internal pure returns (uint256) {
        return x * 2;
    }
}

contract Child is Base, Other(1, "a"), lib.Nested {
    uint256 public count;
    uint256 private constant LIMIT = 100;
    address payable internal immutable owner;
    uint256 transient lock;
    bytes32 public override(A, B) root;
    mapping(address => mapping(uint256 => bool)) public allowed;
    mapping(address user => uint256 balance) balances;
    uint256[] public items;
    uint8[3][] grid;
    function(uint256) external returns (bool) callback;
    Lib.Kind kind;

    struct Order {
        address maker;
        uint128 amount;
        bytes data;
    }

    enum State {
        Open,
        Closed
    }

    event Filled(bytes32 indexed id, uint256 amount);
    error TooLarge(uint256 x);

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    modifier limited(uint256 x) virtual {
        _;
    }

    constructor(address payable owner_) payable Base() {
        owner = owner_;
    }

    receive() external payable {}

    fallback(bytes calldata input) external returns (bytes memory) {
        return input;
    }

    function value() public view override returns (uint256) {
        return count;
    }

    function set(uint256 x) external onlyOwner limited(x) {
        count = x;
    }

    function get(Order memory order, uint256[] calldata ids)
        public
        pure
        virtual
        override(Base, Other)
        returns (uint256 a, bool)
    {
        return (order.amount, ids.length > 0);
    }
}

contract Layout layout at 0x1234 is Base {}

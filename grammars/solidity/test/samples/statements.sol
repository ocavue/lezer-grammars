contract Statements {
    function run(uint256 n, address target) external {
        uint256 total = 0;
        uint256[] memory values = new uint256[](n);
        bytes memory data;
        (uint256 a, , bool ok) = parse(data);
        (a, , ok) = parse(data);
        (total, a) = (a, total);

        for (uint256 i = 0; i < n; i++) {
            if (i % 2 == 0) continue;
            else if (i > 10) break;
            else {
                total += i;
            }
        }

        for (;;) {
            break;
        }

        while (total > 0) {
            total--;
        }

        do {
            total++;
        } while (total < 5);

        unchecked {
            total = total * 2;
        }

        try IToken(target).transfer{gas: 50000}(msg.sender, total) returns (bool success) {
            ok = success;
        } catch Error(string memory reason) {
            emit Failed(reason);
        } catch Panic(uint256 code) {
            revert("panic");
        } catch (bytes memory) {
            revert Failed();
        }

        try this.ping() {} catch {}

        emit Done(total);
        revert Errors.Failed({code: 1});
        delete values;
        return;
    }
}

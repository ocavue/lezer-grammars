// SPDX-License-Identifier: GPL-3.0
pragma solidity ^0.8.20;
pragma solidity >=0.7.0 <0.9.0;
pragma abicoder v2;
pragma experimental SMTChecker;

import "./a.sol";
import "./b.sol" as B;
import * as M from "x";
import {A as B2, C} from "x";
import {Math} from '@openzeppelin/contracts/utils/math/Math.sol';

uint256 constant MAX = 2 ** 256 - 1;
address constant OWNER = 0x5B38Da6a701c568545dCfcB03FcB875f56beddC4;

type Price is uint128;
type Flag is bool;

using {add as +, eq as ==, neg as -} for Price global;
using Math for uint256;
using L for *;

struct Point {
    int256 x;
    int256 y;
}

enum Color { Red, Green, Blue }

error Unauthorized(address caller);

event Log(string message);

function add(Price a, Price b) pure returns (Price) {
    return Price.wrap(Price.unwrap(a) + Price.unwrap(b));
}

function eq(Price a, Price b) pure returns (bool) {
    return Price.unwrap(a) == Price.unwrap(b);
}

function neg(Price a) pure returns (Price) {
    return a;
}

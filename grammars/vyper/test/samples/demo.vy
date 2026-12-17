#pragma version ^0.4.3

event Pledged:
    donor: indexed(address)
    amount: uint256

goal: public(immutable(uint256))
pledges: public(HashMap[address, uint256])
total: public(uint256)

@deploy
def __init__(target: uint256):
    assert target > 0
    goal = target

@external
@payable
def pledge():
    assert msg.value > 0, "empty pledge"
    self.pledges[msg.sender] += msg.value
    self.total += msg.value
    log Pledged(donor=msg.sender, amount=msg.value)

@external
@view
def remaining() -> uint256:
    if self.total >= goal:
        return 0
    return goal - self.total

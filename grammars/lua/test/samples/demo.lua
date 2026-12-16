-- A small inventory module
local Inventory = {}
Inventory.__index = Inventory

local MAX_ITEMS <const> = 64

function Inventory.new(owner)
  local self = setmetatable({}, Inventory)
  self.owner = owner or "nobody"
  self.items = {}
  return self
end

function Inventory:add(name, count)
  count = count or 1
  if #self.items >= MAX_ITEMS then
    error(("inventory of %s is full"):format(self.owner))
  end
  self.items[name] = (self.items[name] or 0) + count
end

function Inventory:total()
  local sum = 0
  for _, count in pairs(self.items) do
    sum = sum + count
  end
  return sum
end

local bag = Inventory.new("alice")
bag:add("apple", 3)
bag:add "pear"

--[[ Print a report.
     Long comments can span lines. ]]
for name, count in pairs(bag.items) do
  print(string.format("%-10s %3d", name, count))
end

local help = [==[
Usage: inventory [options]
]==]
print(help .. "total: " .. bag:total())

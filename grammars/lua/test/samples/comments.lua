#!/usr/bin/env lua
-- line comment
--[[ block
comment ]]
--[==[ block with ]] and ]=] inside ]==]
--[ not a block
--[= not a block either
local x = 1 -- trailing
--[[]] local y = 2
---[[ disabled block
print(x)
--]]

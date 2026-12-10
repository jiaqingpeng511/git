local definitions = require("bookime_defs")

local function filter(input, env)
  for cand in input:iter() do
    local definition = definitions[cand.text]
    if definition then
      cand:get_genuine().comment = definition
    end
    yield(cand)
  end
end

return { filter = filter }


# nightly suite
@nightly @api
Ability: Search
  @index
  Rule: Only published titles appear
    @slow
    Scenario Template: Find <title>
      * I type "<title>"
      @books # seeded data
      Scenarios:
        | title |
        | Rain  |

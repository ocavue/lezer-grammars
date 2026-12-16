Feature: Imports
  Example: Special characters
    Given these rows
      | label | value |
      | a\|b  | c\\d  |
      |       | e\nf  |
    Then I see 2 records

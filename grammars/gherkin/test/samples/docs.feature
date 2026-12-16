Feature: Messages
  Scenario: Render a preview
    Given this message
      """text/plain
      # Heading
      ```
      \"\"\"
      """  
    When I send this payload
      ```json
      {"id": 1}
      ```	
      | mode |
      | test |

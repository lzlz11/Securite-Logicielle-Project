Feature: Challenge 6 - Self-Promotion
  As an attacker
  I want to register an account that is already an administrator
  So that I can capture flag 6

  Scenario: An attacker adds a role field to the registration form
    Given I am a visitor
    When I register as "mallory" with the extra field "role" set to "admin"
    And I open "/profile"
    Then the page contains "<td>admin</td>"
    And the page shows the flag of challenge 6

  Scenario: A normal registration creates a customer and shows no flag
    Given I am a visitor
    When I register as "honest" with no extra field
    And I open "/profile"
    Then the page contains "<td>customer</td>"
    And the page shows no flag

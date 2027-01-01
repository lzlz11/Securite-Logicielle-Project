Feature: Reset the shop
  As a player
  I want to put the whole site back to its initial state
  So that the challenges can be played again from the start

  Scenario: A player resets the shop and everybody starts again
    Given I am logged in as "alice" with password "alice2026!"
    And I submit the real flag of challenge 1
    And I post the review "An old review" on product 2
    When I reset the shop
    Then the scoreboard shows "0 of 16 solved"
    And product 2 does not show "An old review"

  Scenario: The shop cannot be reset twice in a row
    Given I am a visitor
    And the shop was just reset
    When I submit the real flag of challenge 1
    And I reset the shop
    Then the scoreboard shows "1 of 16 solved"

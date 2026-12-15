Feature: Challenge 4 - Someone Else's Order
  As an attacker
  I want to read an order that is not mine
  So that I can capture flag 4

  Scenario: An attacker changes the order id in the URL
    Given I am logged in as "alice" with password "alice2026!"
    When I open "/orders/2"
    Then the page status is 200
    And the page contains "Order #2"
    And the page shows the flag of challenge 4

  Scenario: A customer reads their own order and sees no flag
    Given I am logged in as "alice" with password "alice2026!"
    When I open "/orders/1"
    Then the page status is 200
    And the page shows no flag

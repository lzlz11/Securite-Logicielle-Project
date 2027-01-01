Feature: Challenge 7 - Echo Echo
  As an attacker
  I want the product search to run my JavaScript
  So that I can steal the cookie of a support employee and capture flag 7

  Scenario: An attacker injects a script tag and reports the page to support
    Given I am a visitor
    When I search for "<script>alert(document.cookie)</script>"
    Then the page contains "<script>alert(document.cookie)</script>"
    And the page shows no flag
    When I report the search "<script>alert(document.cookie)</script>" to support
    Then the page shows the flag of challenge 7

  Scenario: A customer reports an ordinary search
    Given I am a visitor
    When I search for "mug"
    Then the page contains "Coffee Mug"
    When I report the search "mug" to support
    Then the page contains "nothing unusual"
    And the page shows no flag

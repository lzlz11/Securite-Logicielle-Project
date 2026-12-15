Feature: Challenge 7 - Echo Echo
  As an attacker
  I want the product search to run my JavaScript
  So that I can steal the victim's cookie and capture flag 7

  Scenario: An attacker injects a script tag that is reflected unescaped
    Given I am a visitor
    When I search for "<script>alert(document.cookie)</script>"
    Then the page contains "<script>alert(document.cookie)</script>"
    And the loyalty cookie holds the flag of challenge 7

  Scenario: A customer searches the shop and sees no injected script
    Given I am a visitor
    When I search for "mug"
    Then the page contains "Coffee Mug"
    And the page shows no flag

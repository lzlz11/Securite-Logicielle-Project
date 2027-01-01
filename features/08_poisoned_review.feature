Feature: Challenge 8 - Poisoned Review
  As an attacker
  I want my review to run in the admin's browser
  So that I can steal the admin's cookie and capture flag 8

  Scenario: A stored review steals the admin's cookie
    Given I am logged in as "bob" with password "B0b-the-builder"
    When I post a review on product 4 that exfiltrates the admin cookie
    And the admin bot reads the new reviews
    Then product 4 shows the flag of challenge 8

  Scenario: A normal review is shown to other shoppers without running
    Given I am logged in as "alice" with password "alice2026!"
    When I post the review "Great product, highly recommend!" on product 2
    Then product 2 shows "Great product, highly recommend!"

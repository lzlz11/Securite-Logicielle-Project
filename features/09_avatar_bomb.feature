Feature: Challenge 9 - Avatar Bomb
  As an attacker
  I want to upload an SVG avatar that runs script when opened
  So that I can steal the cookie of a moderator and capture flag 9

  Scenario: An SVG avatar runs its script when the moderator opens it
    Given I am logged in as "bob" with password "B0b-the-builder"
    When I upload an SVG avatar with a script
    Then my avatar is served as an SVG with its script
    And the page shows the flag of challenge 9

  Scenario: A plain avatar upload is accepted
    Given I am logged in as "alice" with password "alice2026!"
    When I upload a plain avatar
    Then my profile shows an uploaded avatar
    And the page shows no flag

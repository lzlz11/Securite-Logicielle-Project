Feature: Challenge 9 - Avatar Bomb
  As an attacker
  I want to upload an SVG avatar that runs script when opened
  So that its script can read a sensitive cookie and capture flag 9

  Scenario: An uploaded SVG avatar is served so its script runs and can read the secret cookie
    Given I am logged in as "bob" with password "B0b-the-builder"
    When I upload an SVG avatar with a script
    Then my avatar is served as an SVG with its script
    And opening my avatar exposes the flag of challenge 9 in a cookie

  Scenario: A plain avatar upload is accepted
    Given I am logged in as "alice" with password "alice2026!"
    When I upload a plain avatar
    Then my profile shows an uploaded avatar

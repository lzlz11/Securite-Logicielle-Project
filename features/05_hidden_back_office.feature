Feature: Challenge 5 - Hidden Back Office
  As an attacker
  I want to open the user management page without being an administrator
  So that I can capture flag 5

  Scenario: A customer opens the hidden menu link
    Given I am logged in as "alice" with password "alice2026!"
    When I open "/admin/users"
    Then the page status is 200
    And the page contains "bob@campusmart.local"
    And the page shows the flag of challenge 5

  Scenario: The administrator manages users and sees no flag
    Given I am logged in as admin through the login injection
    And I open "/profile"
    When I open "/admin/users"
    Then the page status is 200
    And the page shows no flag

  Scenario: A visitor must log in first
    Given I am a visitor
    When I open "/admin/users"
    Then the page status is 302

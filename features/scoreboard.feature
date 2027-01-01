Feature: Score board
  As a player
  I want to submit the flags I capture
  So that I can follow my progress

  Scenario Outline: Submit a flag
    Given I am a visitor
    When I submit the flag "<flag>" for challenge <id>
    Then the scoreboard shows "<solved> of 16 solved"

    Examples:
      | id | flag                                  | solved |
      | 0  | CMCTF{r0b0ts_t0ld_m3_wh3r3_t0_l00k}   | 1      |
      | 0  | CMCTF{wrong}                          | 0      |
      | 1  | CMCTF{sql_qu0t3s_br34k_l0g1ns}        | 1      |
      | 2  | CMCTF{sql_qu0t3s_br34k_l0g1ns}        | 0      |

  Scenario: Solve the three injection challenges
    Given I am a visitor
    When I submit the real flag of challenge 1
    And I submit the real flag of challenge 2
    And I submit the real flag of challenge 3
    Then the scoreboard shows "3 of 16 solved"

  Scenario: Solve the three access control challenges
    Given I am a visitor
    When I submit the real flag of challenge 4
    And I submit the real flag of challenge 5
    And I submit the real flag of challenge 6
    Then the scoreboard shows "3 of 16 solved"

  Scenario: The score survives a login and a logout
    Given I am a visitor
    When I submit the real flag of challenge 1
    And I log in with username "alice" and password "alice2026!"
    Then the scoreboard shows "1 of 16 solved"
    When I log out
    Then the scoreboard shows "1 of 16 solved"

# Challenge 1 - Admin Login (Injection, easy)

**Goal:** log in as the administrator without knowing the password.
**Flag:** `CMCTF{sql_qu0t3s_br34k_l0g1ns}` (shown after login and on `/profile`).

## Vulnerability

`models/User.js`, `findByCredentials()` builds the login query by string concatenation:

```js
`SELECT ... FROM users WHERE username = '${username}' AND password = '${hash(password)}'`
```

The password is hashed (SHA-256 hex) before it reaches the query, so it cannot carry a payload.
The username is inserted as-is, so a single quote ends the SQL string and the rest of the
input is read as SQL.

## Exploitation

1. Open `/login`. Typing a single quote `'` as username gives "Invalid username or password"
   (the broken query is caught), which already hints that the input is not escaped.
2. Log in with:
   - username: `admin' --`
   - password: anything

   The query becomes:

   ```sql
   SELECT ... FROM users WHERE username = 'admin' --' AND password = '...'
   ```

   `--` starts a comment, so the password check disappears and the `admin` row is returned.
3. The welcome message and `/profile` show the flag. `' OR 1=1 --` works too, because the
   first user in the table is the administrator.

Solve script: `node solutions/01-admin-login.js [base_url]`

## Fix

Use a parameterised query (the original code did this):

```js
db.prepare(`SELECT ${PUBLIC_FIELDS} FROM users WHERE username = ? AND password = ?`)
  .get(username, hash(password));
```

Also: store passwords with a slow salted hash (bcrypt, scrypt, Argon2) instead of unsalted
SHA-256, and rate-limit the login form.

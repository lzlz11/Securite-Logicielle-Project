# Challenge 6 - Self-Promotion (Broken Access Control, hard)

**Goal:** register an account that is already an administrator.
**Flag:** `CMCTF{m4ss_4ss1gnm3nt_pr0m0t10n}` (shown after registration and on `/profile`).

## Vulnerability

`controllers/authController.js`, `register()` copies the whole request body into the new
account (`const account = { ...req.body }`) and passes it to `User.create()`, which accepts a
`role` column. The form only shows username, email and password, but the server stores any
`role` field the client sends. This is mass assignment (OWASP API3, Broken Object Property
Level Authorization).

## Exploitation

1. Look at the profile page of any account: it shows a **Role** (`customer`). The users table
   from challenge 5 shows that the role of the administrator is `admin`.
2. Register with an extra field. In the browser inspector, add
   `<input name="role" value="admin">` to the registration form, or send the request directly:

   ```bash
   curl -i http://localhost:3000/register \
     -d 'username=mallory&email=mallory@evil.io&password=secret1&role=admin'
   ```

3. The new account is an administrator: the welcome message and `/profile` show the flag, and
   **Admin tools** appears in the menu.

A role that does not exist (for example `superuser`) is refused with "Unknown role.", which
confirms that the server reads the field.

Solve script: `node solutions/06-self-promotion.js [base_url]`

## Fix

Copy only the fields a user is allowed to set (allow-list), and set sensitive ones on the server:

```js
const { username, email, password } = req.body;
User.create({ username, email, password }); // role always 'customer'
```

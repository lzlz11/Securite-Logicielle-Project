# Challenge 8 - Poisoned Review (XSS, medium)

**Goal:** make a product review run in the admin's browser and steal the admin's cookie.
**Flag:** `CMCTF{st0r3d_xss_c00k13_m0nst3r}` (the admin cookie, posted back as a review).

## Vulnerability

`views/products/detail.ejs` prints each stored review with the unescaped EJS tag `<%- r.comment %>`:

```ejs
<p><%- r.comment %></p>
```

A comment is stored in the database (`models/Review.js`) and shown to everyone who opens the
product page. Because it is not escaped, a comment that contains a `<script>` becomes real,
executable markup. This is a **stored XSS**: unlike reflected XSS, the payload is saved once and
fires for every later visitor.

The interesting visitor is the **admin bot** (`bot/admin-bot.js`): a headless reader that logs in
and opens the product pages about once a minute to moderate new reviews. Its browser holds a
sensitive cookie that is **not** `HttpOnly` (`cm_flag`, which carries flag 8), so a script running
in its session can read it with `document.cookie`.

## Exploitation

1. Log in as any customer so you can post a review.
2. On a product page, post a review whose body is a script. The container has no internet, so send
   the stolen cookie back to the shop itself. A browser sends the admin's session cookie
   automatically, so the review is posted in the admin's name:

   ```html
   <script>
     fetch('/products/4/reviews', {
       method: 'POST',
       headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
       body: 'rating=5&comment=' + encodeURIComponent(document.cookie)
     });
   </script>
   ```

3. Wait up to a minute. The admin bot opens the product page, your script runs in its session,
   reads `document.cookie` and posts it back as a new review.
4. Reload the product page: a new review now contains `cm_flag=CMCTF{...}`, the admin's cookie.

Solve script: `node solutions/08-poisoned-review.js [base_url]` (posts the payload, waits for the
bot, prints the flag).

## Real-world reference

CVE-2019-7944: a stored XSS in the product comments field of Magento (Open Source before 1.9.4.2,
Commerce before 1.14.4.2, and the 2.1/2.2/2.3 lines before 2.3.2). CampusMart reproduces the same
class of bug with its own review feature and an original scenario.

## Fix

Escape the output with the auto-escaping tag:

```ejs
<p><%= r.comment %></p>
```

Additional hardening:

- Set session and sensitive cookies with `HttpOnly` so script cannot read them.
- Add a Content-Security-Policy that forbids inline scripts (`script-src 'self'`).
- Sanitise rich text server-side (for example with DOMPurify) if some HTML must be allowed.

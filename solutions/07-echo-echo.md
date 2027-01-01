# Challenge 7 - Echo Echo (XSS, easy)

**Goal:** make the product search page run your JavaScript.
**Flag:** `CMCTF{r3fl3ct3d_scr1pt_3ch0}` (in the `cm_loyalty` cookie of a support employee).

## Vulnerability

`views/products/list.ejs` prints the search term with the unescaped EJS tag `<%- q %>`:

```ejs
<h1>Results for "<%- q %>"</h1>
```

Every other template uses `<%= ... %>`, which HTML-escapes its output. Here the raw query is
written straight into the page, so any HTML in `q` becomes part of the document. This is a
**reflected XSS**: the attack travels in the URL and is echoed back in the response.

To make the impact concrete, the shop uses a `cm_loyalty` cookie that is **not** `HttpOnly`, so
client-side JavaScript can read it. The player's own cookie is worthless (`cm_loyalty=guest`): as
in a real attack, the value is in the browser of the **victim**. Here the victim is the support
team. The button **Report this page to support** under the results sends the search to
`POST /products/report`, and `bot/visitor.js` opens the same page in a headless browser whose
`cm_loyalty` cookie is the flag. Support then tells the player whether a pop-up appeared.

In a real shop this would be a session cookie; stealing it lets an attacker hijack the account.

## Exploitation

1. Search for a harmless probe first, e.g. `"><h1>test`, and notice it is rendered as real
   HTML in the "Results for ..." heading instead of being escaped.
2. Search for:

   ```html
   <script>alert(document.cookie)</script>
   ```

   The script runs and shows `cm_loyalty=guest`: the page is vulnerable, but this is our cookie.
3. Click **Report this page to support**. The script runs in their browser and the answer shows
   their cookie: `Support opened it and got a pop-up: cm_loyalty=CMCTF{...}`.

Event handlers work too, e.g. `<img src=x onerror=alert(document.cookie)>`. Reading the page source
or the response headers is not enough: the flag is never sent to the player's browser before a
script has run on the other side.

Solve script: `node solutions/07-echo-echo.js [base_url]` (prints the flag).

## Real-world reference

CVE-2026-44376: CubeCart (6.x) before 6.7.0 contains an unauthenticated reflected XSS in its
search feature, where the search term is reflected into the page without escaping. CampusMart's
product search reproduces the same class of bug with an original scenario.

## Fix

Escape the output. In EJS, use the auto-escaping tag:

```ejs
<h1>Results for "<%= q %>"</h1>
```

Additional hardening:

- Set sensitive cookies with `HttpOnly` (and `Secure` over HTTPS) so script cannot read them.
- Add a Content-Security-Policy that forbids inline scripts.

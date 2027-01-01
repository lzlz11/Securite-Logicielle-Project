# Challenge 4 - Someone Else's Order (Broken Access Control, easy)

**Goal:** read an order that belongs to another customer.
**Flag:** `CMCTF{1d0r_0rd3rs_4r3_publ1c}` (shown on the order page).

## Vulnerability

`controllers/orderController.js`, `detail()` loads the order by the id taken from the URL and
renders it. It checks that the user is logged in (`requireLogin`) but never checks that the
order belongs to that user. This is an Insecure Direct Object Reference (IDOR), OWASP A01.

## Exploitation

1. Log in as `alice` / `alice2026!` and open **Orders**: her order is `/orders/1`.
2. Change the number in the URL: `/orders/2` (bob's order), `/orders/3`, ...
3. The page shows another customer's products, total and delivery note, plus the flag.

Order ids are small sequential integers, so every order of the shop can be listed with a loop.

Solve script: `node solutions/04-someone-elses-order.js [base_url]`

## Fix

Check ownership on the server for every object loaded by id:

```js
if (!order || order.user_id !== req.session.userId) return next(); // 404
```

Better still, query by both keys (`WHERE id = ? AND user_id = ?`) so the check cannot be
forgotten, and use random identifiers (UUIDs) so ids cannot be guessed.

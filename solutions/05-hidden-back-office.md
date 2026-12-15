# Challenge 5 - Hidden Back Office (Broken Access Control, medium)

**Goal:** reach the user management page without being an administrator.
**Flag:** `CMCTF{h1dd3n_1s_n0t_pr0t3ct3d}` (shown on `/admin/users`).

## Vulnerability

The menu has a **Users** link to `/admin/users`. For customers the link is not removed, only
hidden with the HTML `hidden` attribute (`views/partials/header.ejs`). On the server,
`routes/index.js` protects the page with `requireLogin` but forgets `requireAdmin`, so any
logged-in user can open it. Hiding a feature in the interface is not access control.

## Exploitation

1. Find the page. Any of these works:
   - `robots.txt` says `Disallow: /admin`, so something lives under `/admin`.
   - Log in as a customer and view the page source (or the browser inspector): the menu contains
     `<a href="/admin/users" class="admin-only" hidden>Users</a>`.
2. While logged in as `alice`, open `/admin/users`.
3. The page lists every account (username, email, role, credit) and shows the flag.

The list of usernames is useful for the Broken Authentication challenges.

Solve script: `node solutions/05-hidden-back-office.js [base_url]`

## Fix

Enforce the role on the server for every admin route, as `/admin/tools` already does:

```js
router.get('/admin/users', requireLogin, requireAdmin, admin.users);
```

Even better, mount all `/admin` routes on a router that applies `requireAdmin` once, so a new
page cannot forget it. Do not send admin links to customers at all.

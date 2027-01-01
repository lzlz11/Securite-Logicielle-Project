# Challenge 9 - Avatar Bomb (XSS, hard)

**Goal:** upload an avatar that runs JavaScript when it is opened.
**Flag:** `CMCTF{svg_1s_n0t_4n_1m4g3}` (in the `cm_secret` cookie of a moderator).

## Vulnerability

The profile page lets any logged-in user upload an avatar (`controllers/avatarController.js`). The
upload accepts `.svg`, and an SVG is XML, not a bitmap: it can contain a `<script>` element (the
hint: "an image does not have to be a bitmap").

The uploaded file is served back from the shop's own origin at `/uploads/<name>` with its real
content type and no sanitisation:

```js
res.type('image/svg+xml'); // for a .svg
res.sendFile(file);
```

A browser does **not** run the script when the SVG is shown inside an `<img>` tag, but it **does**
run it when the SVG is opened directly as a page. Because the file is served same-origin as
`image/svg+xml`, opening `/uploads/<name>` executes its script in the context of campusmart, where
it can read every cookie that is not `HttpOnly`.

The victim is a moderator who opens every new SVG avatar (`bot/visitor.js`, a headless browser).
The moderator has a `cm_secret` cookie that is not `HttpOnly` and holds the flag. Players never
receive this cookie.

## Exploitation

1. Log in as any customer.
2. Upload this file as your avatar (`evil.svg`):

   ```xml
   <svg xmlns="http://www.w3.org/2000/svg">
     <script>alert(document.cookie)</script>
   </svg>
   ```

3. The moderator opens the file at once. The script runs in their browser, and the message on the
   profile page shows what popped up: `cm_secret=CMCTF{...}`.

Opening `/uploads/<name>` ourselves also runs the script, but only shows our own cookies.
`<svg xmlns="http://www.w3.org/2000/svg" onload="alert(document.cookie)"/>` works too.

Solve script: `node solutions/09-avatar-bomb.js [base_url]` (uploads the avatar, prints the flag).

## Real-world reference

CVE-2026-72594: a stored XSS in LobeHub Lobe-Chat (through v2.2.13) where a low-privileged user
uploads a crafted SVG as their avatar; the app accepts SVG as a valid image and SVG natively
supports embedded JavaScript via `<script>` and handlers such as `onload`. CampusMart reproduces
the same class of bug with its own avatar upload and an original scenario.

## Fix

- Do not accept SVG as an avatar (allow only real bitmap types: png, jpg, gif, webp), and check the
  file's real bytes, not just its extension.
- If SVG must be allowed, sanitise it server-side (for example with DOMPurify) and serve uploads
  with `Content-Disposition: attachment` or from a separate, sandboxed origin.
- Set sensitive cookies with `HttpOnly`, and add a Content-Security-Policy that forbids inline
  scripts.

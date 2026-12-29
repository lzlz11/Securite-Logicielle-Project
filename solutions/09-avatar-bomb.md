# Challenge 9 - Avatar Bomb (XSS, hard)

**Goal:** upload an avatar that runs JavaScript when it is opened.
**Flag:** `CMCTF{svg_1s_n0t_4n_1m4g3}` (read from the `cm_secret` cookie by the SVG's script).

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
it can read the `cm_secret` cookie (which is not `HttpOnly`).

## Exploitation

1. Log in as any customer.
2. Upload this file as your avatar (`evil.svg`):

   ```xml
   <svg xmlns="http://www.w3.org/2000/svg">
     <script>alert(document.cookie)</script>
   </svg>
   ```

3. Open the uploaded file directly (its URL is `/uploads/<name>`, shown as your avatar on the
   profile page). The script runs and reads `document.cookie`, which contains
   `cm_secret=CMCTF{...}`.

Solve script: `node solutions/09-avatar-bomb.js [base_url]` (uploads the avatar, opens it, prints
the flag).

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

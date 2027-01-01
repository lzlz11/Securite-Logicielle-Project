#!/usr/bin/env node
// Fails if a tracked text file contains Chinese characters.
// The project must be in English. Usage: npm run check:text
const { execFileSync } = require('child_process');
const fs = require('fs');

const SELF = 'scripts/check-text.js';
const BINARY = /\.(png|jpe?g|gif|ico|webp|db|woff2?)$/i;
// CJK punctuation, ideographs and full-width forms, written as code points.
const CJK = new RegExp('[\u3000-\u303f\u3400-\u4dbf\u4e00-\u9fff\uff00-\uffef]');

const files = execFileSync('git', ['ls-files', '-z'], { encoding: 'utf8' }).split('\0')
  .filter((f) => f && f !== SELF && f !== 'package-lock.json' && !BINARY.test(f) && fs.existsSync(f));

const problems = [];
for (const file of files) {
  fs.readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    if (CJK.test(line)) problems.push(`${file}:${i + 1}: non-English (CJK) text`);
  });
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} problem(s) in ${files.length} files.`);
  process.exit(1);
}
console.log(`check:text OK (${files.length} files)`);

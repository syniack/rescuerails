#!/usr/bin/env node
// Runs every *.test.js in this folder; exits non-zero on first failure.
const { execFileSync } = require('child_process');
const fs = require('fs');
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort();
for (const f of files) {
  console.log('== ' + f);
  execFileSync(process.execPath, [__dirname + '/' + f], { stdio: 'inherit' });
}
console.log('All ' + files.length + ' test files PASS');

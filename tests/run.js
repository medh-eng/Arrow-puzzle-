#!/usr/bin/env node
/* Runs every tests/*.test.js with Node's built-in test runner. Lists the files itself so it works
   on Node 18, 20 and 22 alike (folder and glob arguments behave differently between versions). */
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path');
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort().map(f => path.join(__dirname, f));
const r = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit' });
process.exit(r.status ?? 1);

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');

const criticalFiles = [
  'index.html',
  'offline-sync-and-tools.js',
  'pro-assistant.js',
  'rural-analytics-and-ai.js',
  'sw.js',
  'logo.png',
  'manifest.json'
];

const criticalSubFiles = [
  'scout/index.html',
  'scout/app.js',
  'scout/styles.css',
  'scout/sw.js'
];

// Fail-fast BEFORE touching dist/ so a missing Service Worker never breaks offline PWA!
const missing = [...criticalFiles, ...criticalSubFiles].filter(
  (rel) => !fs.existsSync(path.join(root, rel))
);
if (missing.length > 0) {
  console.error('BUILD ABORTED! Missing critical files:', missing);
  process.exit(1);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of criticalFiles) {
  fs.copyFileSync(path.join(root, file), path.join(dist, file));
}

const scoutSrc = path.join(root, 'scout');
if (fs.existsSync(scoutSrc)) {
  fs.cpSync(scoutSrc, path.join(dist, 'scout'), { recursive: true });
}

const wellKnownSrc = path.join(root, '.well-known');
if (fs.existsSync(wellKnownSrc)) {
  fs.cpSync(wellKnownSrc, path.join(dist, '.well-known'), { recursive: true });
}

console.log('Clean dist/ built & verified:', fs.readdirSync(dist));

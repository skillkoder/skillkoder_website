/**
 * Tells Bing (and so ChatGPT search, Copilot, DuckDuckGo) about new/changed URLs.
 * Run after each deploy:  node scripts/indexnow.mjs
 * The key file public/144534f50e4a9d8587f97bc4748a62ec.txt must be live at the site root first.
 */
import fs from 'node:fs';
const KEY = '144534f50e4a9d8587f97bc4748a62ec';
const HOST = 'www.skillkoder.com';
const xml = fs.readFileSync(new URL('../build/sitemap.xml', import.meta.url), 'utf8');
const urlList = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
});
console.log('IndexNow submitted', urlList.length, 'URLs, status', res.status);

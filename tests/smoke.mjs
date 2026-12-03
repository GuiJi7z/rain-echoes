import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];
let checks = 0;

function check(name, condition, detail = '') {
  checks++;
  if (!condition) failures.push(name + (detail ? ' — ' + detail : ''));
}

function read(file) {
  return readFileSync(join(root, file), 'utf8');
}

function pngSize(file) {
  const buf = readFileSync(join(root, file));
  check(file + ' 是 PNG', buf.slice(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])));
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** @type {string[]} */
const pages = ['index.html', 'time-rewind.html', 'rain-knock.html', 'echo-map.html', 'rain-radio.html', 'half-open.html', '404.html', 'changelog.html'];
const assets = [
  'index.html', 'time-rewind.html', 'rain-knock.html', 'echo-map.html', 'rain-radio.html', 'half-open.html', '404.html', 'changelog.html',
  'favicon.ico', 'favicon.svg', 'apple-touch-icon.png', 'site.webmanifest', 'sw.js', '_headers',
  'robots.txt', 'sitemap.xml',
  'icons/icon-192.png', 'icons/icon-512.png',
  'icons/icon-maskable-192.png', 'icons/icon-maskable-512.png',
  'screenshots/share.png', 'screenshots/share-rewind.png', 'screenshots/share-rain-knock.png',
  'screenshots/share-echo-map.png', 'screenshots/share-rain-radio.png', 'screenshots/share-half-open.png'
];

for (const file of assets) {
  check('文件存在：' + file, existsSync(join(root, file)));
}

for (const page of pages) {
  const html = read(page);
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  scripts.forEach((code, i) => {
    checks++;
    try {
      new Function(code);
    } catch (err) {
      failures.push(page + ' 内联脚本 #' + (i + 1) + ' 语法错误：' + err.message);
    }
  });

  const markup = html.replace(/<script>[\s\S]*?<\/script>/g, '').replace(/<style>[\s\S]*?<\/style>/g, '');
  const ids = [...markup.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const dupes = [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  check(page + ' 无重复 id', dupes.length === 0, dupes.join(', '));
}

const manifest = JSON.parse(read('site.webmanifest'));
check('manifest 含 maskable 图标', manifest.icons.some(icon => icon.purpose === 'maskable'));
check('manifest 图标齐全', manifest.icons.length >= 4);

const sw = read('sw.js');
check('sw.js 可解析', (() => { try { new Function(sw); return true; } catch { return false; } })());
check('sw.js 缓存含 404 与更新日志', sw.includes('404.html') && sw.includes('changelog.html'));
check('sw.js 缓存含五款游戏', ['time-rewind.html','rain-knock.html','echo-map.html','rain-radio.html','half-open.html'].every(p => sw.includes(p)));
check('sw.js 缓存含分享卡', ['share-rewind.png','share-rain-knock.png','share-echo-map.png','share-rain-radio.png','share-half-open.png'].every(p => sw.includes(p)));

const headers = read('_headers');
check('_headers 含安全头', headers.includes('X-Content-Type-Options') && headers.includes('Referrer-Policy'));
check('_headers 对 sw.js 设 no-cache', headers.includes('/sw.js') && headers.includes('no-cache'));

const rewind = read('time-rewind.html');
for (const token of ['记忆完整', 'portraitHint', 'pauseSwapBtn', 'pollGamepad', 'clearChallengeBtn', 'pausePadHint']) {
  check('回溯包含 ' + token, rewind.includes(token));
}
for (const token of ['手柄 A 跳', 'swap', 'memory-epilogue']) {
  check('回溯包含 ' + token, rewind.includes(token));
}

const rain = read('rain-knock.html');
for (const token of ['srStatus', 'typing-skip', 'settingsModal', 'galleryFilters', 'epilogueCard', 'share-rain-knock.png']) {
  check('雨夜包含 ' + token, rain.includes(token));
}
check('雨夜仍为 9 个结局', rain.includes('/9') && rain.includes('ENDING_ORDER'));

const echo = read('echo-map.html');
for (const token of ['回声地图', 'ECHO MAP', 'emitPulse', 'rotate-tip', 'share-echo-map.png']) {
  check('回声地图包含 ' + token, echo.includes(token));
}
const radio = read('rain-radio.html');
for (const token of ['雨夜电台', 'NIGHT RADIO', '108.0', 'finalChoices', 'share-rain-radio.png']) {
  check('雨夜电台包含 ' + token, radio.includes(token));
}
const half = read('half-open.html');
for (const token of ['半掩', 'HALF-OPEN', 'slitRange', 'finalScreen', 'share-half-open.png']) {
  check('半掩包含 ' + token, half.includes(token));
}

const index = read('index.html');
for (const token of ['installBtn', '最近更新', 'changelog.html', 'echo-map.html', 'rain-radio.html', 'half-open.html']) {
  check('首页包含 ' + token, index.includes(token));
}

const changelog = read('changelog.html');
check('更新日志标题', changelog.includes('更新日志') && changelog.includes('2026-12-03'));

const sitemap = read('sitemap.xml');
check('sitemap 含更新日志', sitemap.includes('/changelog'));
check('sitemap 含三款新游戏', ['/echo-map','/rain-radio','/half-open'].every(p => sitemap.includes(p)));

const ogEcho = /og:image" content="([^"]*share-echo-map\.png)"/.exec(echo);
const ogRadio = /og:image" content="([^"]*share-rain-radio\.png)"/.exec(radio);
const ogHalf = /og:image" content="([^"]*share-half-open\.png)"/.exec(half);
check('回声地图 OG 分享卡', !!ogEcho);
check('雨夜电台 OG 分享卡', !!ogRadio);
check('半掩 OG 分享卡', !!ogHalf);

const ogRewind = /og:image" content="([^"]*share-rewind\.png)"/.exec(rewind);
const ogRain = /og:image" content="([^"]*share-rain-knock\.png)"/.exec(rain);
check('回溯 OG 指向专属分享卡', !!ogRewind);
check('雨夜 OG 指向专属分享卡', !!ogRain);

const cardRewind = pngSize('screenshots/share-rewind.png');
const cardRain = pngSize('screenshots/share-rain-knock.png');
const cardEcho = pngSize('screenshots/share-echo-map.png');
const cardRadio = pngSize('screenshots/share-rain-radio.png');
const cardHalf = pngSize('screenshots/share-half-open.png');
check('回溯分享卡 1200×630', cardRewind.width === 1200 && cardRewind.height === 630);
check('雨夜分享卡 1200×630', cardRain.width === 1200 && cardRain.height === 630);
check('回声地图分享卡 1200×630', cardEcho.width === 1200 && cardEcho.height === 630);
check('雨夜电台分享卡 1200×630', cardRadio.width === 1200 && cardRadio.height === 630);
check('半掩分享卡 1200×630', cardHalf.width === 1200 && cardHalf.height === 630);
check('maskable 512 尺寸', pngSize('icons/icon-maskable-512.png').width === 512);
check('普通 512 图标尺寸', pngSize('icons/icon-512.png').width === 512);

if (failures.length) {
  console.error('✗ ' + failures.length + ' / ' + checks + ' 项失败');
  for (const failure of failures) console.error('  - ' + failure);
  process.exit(1);
}
console.log('✓ ' + checks + ' 项检查全部通过');

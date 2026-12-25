// ビルド後の確認。公開前に、確認中のメモ書きや、SEOに必要な要素の抜けがないかを見る。
import fs from 'node:fs';
import path from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const errors = [];
const pages = fs.readdirSync(dist).filter((f) => f.endsWith('.html'));

for (const file of pages) {
  const html = fs.readFileSync(path.join(dist, file), 'utf8');
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '');
  const text = body.replace(/<[^>]+>/g, ' ');
  const need = (ok, msg) => { if (!ok) errors.push(`${file}: ${msg}`); };

  need(/<title>[^<]{5,}<\/title>/.test(html), 'title がありません');
  need(/<meta name="description" content="[^"]{30,}"/.test(html) || file === '404.html', 'description が短いか、ありません');
  need(/<link rel="canonical" href="https:\/\/livpromotion\.com/.test(html), 'canonical がありません');
  need((body.match(/<h1[\s>]/g) || []).length === 1, 'h1 は1ページに1つにしてください');
  need(!/確認中|\[[^\]]*(掲載|確認|本文)[^\]]*\]/.test(text), '確認中のメモ書きが残っています');
  need(!/href="#"/.test(body), 'リンク先が空（#）のリンクがあります');
  need(!/<img(?![^>]*\balt=)[^>]*>/.test(body), 'alt のない画像があります');

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch { errors.push(`${file}: 構造化データ(JSON-LD)が壊れています`); }
  }
  // サイト内リンクの行き先が存在するか
  for (const m of body.matchAll(/href="(\/[^"#?]*)/g)) {
    const p = m[1] === '/' ? 'index.html' : m[1].replace(/^\//, '');
    const ok = fs.existsSync(path.join(dist, p)) || fs.existsSync(path.join(dist, p + '.html'));
    need(ok, `リンク切れ: ${m[1]}`);
  }
}

for (const f of ['sitemap.xml', 'robots.txt', 'llms.txt', 'og/og-default.png', 'favicon.svg']) {
  if (!fs.existsSync(path.join(dist, f))) errors.push(`${f} がありません`);
}

if (errors.length) {
  console.error('確認で問題が見つかりました:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`OK: ${pages.length} ページを確認しました`);

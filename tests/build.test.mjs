// ビルド結果（dist/）に対する検査。先に `npm run build` を実行しておく。
import { test, before } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const read = (p) => readFileSync(join(dist, p), 'utf8');
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });

let pages = [];
before(() => {
  assert.ok(existsSync(dist), 'dist/ がありません。先に npm run build を実行してください。');
  pages = walk(dist).filter((p) => p.endsWith('.html'));
});

const ld = (html) =>
  [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap((m) => JSON.parse(m[1])['@graph']);

test('すべてのページに title・description・canonical・h1（1つ）がある', () => {
  assert.ok(pages.length >= 8);
  for (const p of pages) {
    const html = readFileSync(p, 'utf8');
    assert.match(html, /<title>[^<]+<\/title>/, p);
    assert.match(html, /<meta name="description" content="[^"]{20,}"/, p);
    assert.match(html, /<link rel="canonical" href="https:\/\/[^"]+"/, p);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `h1 は1つ: ${p}`);
    assert.match(html, /<html lang="ja"/, p);
  }
});

test('トップページに Organization と WebSite の構造化データがある', () => {
  const types = ld(read('index.html')).map((n) => n['@type']);
  assert.ok(types.includes('Organization'));
  assert.ok(types.includes('WebSite'));
});

test('FAQ：すべての質問が HTML と FAQPage 構造化データの両方に載っている', () => {
  const count = readdirSync(new URL('../src/content/faq/', import.meta.url).pathname).filter((f) => f.endsWith('.md')).length;
  const html = read('faq/index.html');
  const faq = ld(html).find((n) => n['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, count);
  assert.equal((html.match(/<details /g) ?? []).length, count);
  for (const q of faq.mainEntity) {
    assert.ok(q.acceptedAnswer.text.length > 30, q.name);
    assert.ok(html.includes(q.name), q.name);
  }
});

test('ブログ記事に BlogPosting の構造化データがある', () => {
  const posts = pages.filter((p) => /\/blog\/[^/]+\/index\.html$/.test(p));
  assert.ok(posts.length >= 1);
  for (const p of posts) {
    const node = ld(readFileSync(p, 'utf8')).find((n) => n['@type'] === 'BlogPosting');
    assert.ok(node?.headline && node.datePublished, p);
  }
});

test('検索・AI向けのファイルがそろっている', () => {
  for (const f of ['robots.txt', 'sitemap-index.xml', 'rss.xml', 'llms.txt', 'llms-full.txt', '404.html']) {
    assert.ok(existsSync(join(dist, f)), f);
  }
  assert.match(read('robots.txt'), /Sitemap: https:\/\//);
  assert.match(read('llms-full.txt'), /### 営業の成約率が上がらないとき/);
});

test('サイト内リンクが切れていない', () => {
  for (const p of pages) {
    const html = readFileSync(p, 'utf8');
    for (const [, href] of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) {
      const target = href.endsWith('/') ? join(dist, href, 'index.html') : join(dist, href);
      assert.ok(existsSync(target), `${p} → ${href}`);
    }
  }
});

test('「世界で一番」を順位・実績として表示していない（No.1 表記がない）', () => {
  for (const p of pages) {
    const text = readFileSync(p, 'utf8').replace(/<script.*?<\/script>/gs, '');
    assert.doesNotMatch(text, /No\.?\s?1|ナンバーワン|業界一位|日本一/, p);
  }
});

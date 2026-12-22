import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchAllBlogs, readMicroCmsConfig } from '../src/lib/microcms.ts';

test('microCMS の設定が欠けていれば null（ローカル記事に切り替わる）', () => {
  assert.equal(readMicroCmsConfig({}), null);
  assert.equal(readMicroCmsConfig({ MICROCMS_SERVICE_DOMAIN: 'x' }), null);
  assert.equal(readMicroCmsConfig({ MICROCMS_SERVICE_DOMAIN: ' ', MICROCMS_API_KEY: 'k' }), null);
});

test('設定がそろえば、エンドポイントの既定値は blogs', () => {
  assert.deepEqual(readMicroCmsConfig({ MICROCMS_SERVICE_DOMAIN: 'liv', MICROCMS_API_KEY: 'k' }), {
    serviceDomain: 'liv',
    apiKey: 'k',
    endpoint: 'blogs',
  });
});

test('100件を超える記事はページングして全件取得し、APIキーはヘッダーで送る', async () => {
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    const offset = Number(new URL(url).searchParams.get('offset'));
    const size = offset === 0 ? 100 : 30;
    const contents = Array.from({ length: size }, (_, i) => ({ id: `p${offset + i}` }));
    return new Response(JSON.stringify({ contents, totalCount: 130, offset, limit: 100 }));
  };
  const all = await fetchAllBlogs({ serviceDomain: 'liv', apiKey: 'secret', endpoint: 'blogs' }, fetcher);
  assert.equal(all.length, 130);
  assert.equal(calls.length, 2);
  assert.ok(calls[0].url.startsWith('https://liv.microcms.io/api/v1/blogs?'));
  assert.ok(!calls[0].url.includes('secret'));
  assert.equal(calls[0].init.headers['X-MICROCMS-API-KEY'], 'secret');
});

test('microCMS がエラーを返したらビルドを失敗させる（古い内容で公開しない）', async () => {
  const fetcher = async () => new Response('', { status: 401, statusText: 'Unauthorized' });
  await assert.rejects(fetchAllBlogs({ serviceDomain: 'liv', apiKey: 'bad', endpoint: 'blogs' }, fetcher), /401/);
});

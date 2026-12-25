/**
 * Cloudflare Worker
 * - 静的ファイル（Astro がビルドした dist/）を配信する
 * - /api/contact でお問い合わせフォームを受け取り、Resend でメールを送る
 * - 本番ドメイン以外（プレビュー用の workers.dev など）は、検索結果に出ないようにする
 */
export interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  PROD_HOST: string; // 本番ドメイン
  CONTACT_TO: string; // お問い合わせの通知先
  CONTACT_FROM: string; // 送信元の表示（Resend で認証済みのドメイン）
  RESEND_API_KEY?: string; // シークレット（wrangler secret put RESEND_API_KEY）
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

async function sendMail(env: Env, mail: Record<string, unknown>) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mail),
  });
  if (!res.ok) throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function handleContact(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') return json({ error: 'この方法では送信できません。' }, 405);

  // 別サイトからの送信を受け付けない
  const origin = request.headers.get('Origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) {
    return json({ error: '送信できませんでした。' }, 403);
  }

  let data: Record<string, unknown>;
  try {
    data = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: '送信内容を読み取れませんでした。' }, 400);
  }

  // スパム対策：隠し項目に入力がある／表示から3秒未満の送信は、受け付けたふりをして捨てる
  if (str(data.website, 10) !== '' || (typeof data.elapsed === 'number' && data.elapsed < 3000)) {
    return json({ ok: true });
  }

  const f = {
    company: str(data.company, 200),
    name: str(data.name, 100),
    title: str(data.title, 100),
    email: str(data.email, 200),
    tel: str(data.tel, 40),
    exhibition: str(data.exhibition, 300),
    message: str(data.message, 5000),
    page: str(data.page, 300),
  };
  if (!f.company || !f.name || !f.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
    return json({ error: '必須の項目と、メールアドレスの形式をご確認ください。' }, 400);
  }
  if (data.agree !== '1') {
    return json({ error: '個人情報保護方針への同意が必要です。' }, 400);
  }
  if (!env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY が設定されていません');
    return json({ error: 'ただいま送信を受け付けられません。時間をおいて、もう一度お試しください。' }, 503);
  }

  const rows: [string, string][] = [
    ['会社名', f.company],
    ['お名前', f.name],
    ['役職', f.title || '（未入力）'],
    ['メールアドレス', f.email],
    ['電話番号', f.tel || '（未入力）'],
    ['次に出展する展示会と時期', f.exhibition || '（未入力）'],
    ['ご相談内容', f.message],
  ];
  const text = rows.map(([k, v]) => `■ ${k}\n${v}`).join('\n\n');
  const table =
    '<table style="width:100%;border-collapse:collapse;font-size:14px">' +
    rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 0;color:#666;width:200px;vertical-align:top">■ ${esc(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${esc(v)}</td></tr>`,
      )
      .join('') +
    '</table>';
  const wrap = (inner: string) =>
    `<div style="font-family:sans-serif;font-size:14px;line-height:1.8;color:#333;max-width:600px;margin:0 auto">${inner}</div>`;

  try {
    // ① 社内への通知（返信先はお客様）
    await sendMail(env, {
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: f.email,
      subject: `【HPお問い合わせ】${f.company} ${f.name} 様`,
      text: `ホームページから展示会営業のご相談が届きました。\n\n${text}\n\n送信元ページ：${f.page}`,
      html: wrap(
        `<p>ホームページから展示会営業のご相談が届きました。</p><hr style="border:none;border-top:1px solid #ddd;margin:20px 0">${table}<hr style="border:none;border-top:1px solid #ddd;margin:20px 0"><p style="font-size:12px;color:#666">送信元ページ：${esc(f.page)}</p>`,
      ),
    });
  } catch (err) {
    console.error('contact notify failed', err);
    return json({ error: '送信できませんでした。時間をおいて、もう一度お試しください。' }, 502);
  }

  try {
    // ② お客様への受付確認（失敗しても、受付自体は成立させる）
    await sendMail(env, {
      from: env.CONTACT_FROM,
      to: [f.email],
      subject: '【リブプロモーション】ご相談を受け付けました',
      text: `${f.name} 様\n\nこの度は、リブプロモーション株式会社へお問い合わせいただき、誠にありがとうございます。\n以下の内容で受け付けました。内容を確認のうえ、担当者よりご連絡します。\n\n${text}\n\n※ 本メールは自動送信です。お心当たりのない場合は、お手数ですが破棄してください。\n\nリブプロモーション株式会社\nhttps://${env.PROD_HOST}`,
      html: wrap(
        `<p>${esc(f.name)} 様</p><p>この度は、リブプロモーション株式会社へお問い合わせいただき、誠にありがとうございます。<br>以下の内容で受け付けました。内容を確認のうえ、担当者よりご連絡します。</p><hr style="border:none;border-top:1px solid #ddd;margin:20px 0">${table}<hr style="border:none;border-top:1px solid #ddd;margin:20px 0"><p style="color:#999;font-size:12px">※ 本メールは自動送信です。お心当たりのない場合は、お手数ですが破棄してください。</p><p style="font-size:12px;color:#666">リブプロモーション株式会社<br>https://${esc(env.PROD_HOST)}</p>`,
      ),
    });
  } catch (err) {
    console.error('contact auto-reply failed', err);
  }

  return json({ ok: true });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // www 付きは、www なしへ寄せる
    if (url.hostname === `www.${env.PROD_HOST}`) {
      url.hostname = env.PROD_HOST;
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === '/api/contact') return handleContact(request, env);
    if (url.pathname.startsWith('/api/')) return json({ error: 'not found' }, 404);

    const res = await env.ASSETS.fetch(request);
    const out = new Response(res.body, res);
    out.headers.set('X-Content-Type-Options', 'nosniff');
    out.headers.set('X-Frame-Options', 'SAMEORIGIN');
    out.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    out.headers.set('Strict-Transport-Security', 'max-age=31536000');
    // 本番ドメイン以外は、検索エンジンに登録させない（内容の重複を防ぐ）
    if (url.hostname !== env.PROD_HOST) out.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return out;
  },
};

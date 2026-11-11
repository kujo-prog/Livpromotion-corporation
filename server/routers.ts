import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { Resend } from "resend";
import { ENV } from "./_core/env";
import { publicCmsRouter } from "./publicCms";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  publicCms: publicCmsRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  contact: router({
    submit: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        company: z.string().optional(),
        email: z.string().email(),
        tel: z.string().optional(),
        type: z.string().min(1),
        message: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        const resend = new Resend(ENV.resendApiKey);

        const typeLabels: Record<string, string> = {
          service: "サービスについて",
          price: "料金・お見積りについて",
          jv: "業務提携・JVのご相談",
          recruit: "採用について",
          media: "取材・メディア掲載のご依頼",
          seminar: "セミナー・研修について",
          other: "その他",
        };
        const typeLabel = typeLabels[input.type] ?? input.type;

        // ① ユーザーへの自動返信メール
        await resend.emails.send({
          from: "リブプロモーション株式会社 <noreply@livpromotion.com>",
          to: [input.email],
          subject: "【リブプロモーション】お問い合わせを受け付けました",
          html: `
<div style="font-family: sans-serif; font-size: 14px; line-height: 1.8; color: #333; max-width: 600px; margin: 0 auto;">
  <p>${input.name} 様</p>
  <p>この度は、リブプロモーション株式会社へお問い合わせいただき、<br>誠にありがとうございます。</p>
  <p>以下の内容でお問い合わせを受け付けました。</p>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
  <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
    <tr><td style="padding: 8px 0; color: #666; width: 160px;">■ お名前</td><td style="padding: 8px 0;">${input.name}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ 会社名・屋号</td><td style="padding: 8px 0;">${input.company || "（未入力）"}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ メールアドレス</td><td style="padding: 8px 0;">${input.email}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ 電話番号</td><td style="padding: 8px 0;">${input.tel || "（未入力）"}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ お問い合わせ種別</td><td style="padding: 8px 0;">${typeLabel}</td></tr>
    <tr><td style="padding: 8px 0; color: #666; vertical-align: top;">■ お問い合わせ内容</td><td style="padding: 8px 0; white-space: pre-wrap;">${input.message}</td></tr>
  </table>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
  <p>担当者より<strong>2営業日以内</strong>にご連絡いたします。<br>しばらくお待ちくださいますよう、よろしくお願いいたします。</p>
  <p style="color: #999; font-size: 12px;">※ 本メールは自動送信メールです。このメールへの返信はお受けできませんので、ご了承ください。<br>お急ぎの場合は、LINEよりお気軽にご連絡ください。</p>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
  <p style="font-size: 12px; color: #666;">
    リブプロモーション株式会社<br>
    MAIL：kanribu@livpromotion.com<br>
    URL：https://livpromotion.com
  </p>
</div>
          `,
        });

        // ② 管理者への通知メール
        await resend.emails.send({
          from: "お問い合わせフォーム <noreply@livpromotion.com>",
          to: ["kanribu@livpromotion.com"],
          subject: `【新着お問い合わせ】${input.name} 様より（${typeLabel}）`,
          html: `
<div style="font-family: sans-serif; font-size: 14px; line-height: 1.8; color: #333; max-width: 600px; margin: 0 auto;">
  <p>新しいお問い合わせが届きました。</p>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
  <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
    <tr><td style="padding: 8px 0; color: #666; width: 160px;">■ お名前</td><td style="padding: 8px 0;">${input.name}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ 会社名・屋号</td><td style="padding: 8px 0;">${input.company || "（未入力）"}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ メールアドレス</td><td style="padding: 8px 0;"><a href="mailto:${input.email}">${input.email}</a></td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ 電話番号</td><td style="padding: 8px 0;">${input.tel || "（未入力）"}</td></tr>
    <tr><td style="padding: 8px 0; color: #666;">■ お問い合わせ種別</td><td style="padding: 8px 0;">${typeLabel}</td></tr>
    <tr><td style="padding: 8px 0; color: #666; vertical-align: top;">■ お問い合わせ内容</td><td style="padding: 8px 0; white-space: pre-wrap;">${input.message}</td></tr>
  </table>
  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;" />
  <p style="font-size: 12px; color: #999;">このメールはサイトのお問い合わせフォームから自動送信されました。</p>
</div>
          `,
        });

        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;

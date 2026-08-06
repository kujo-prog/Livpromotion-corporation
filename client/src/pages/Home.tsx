/**
 * Home Page — Precision White design
 * Sections: Hero, Services, Cases, Recruit, CSR, FAQ teaser, CTA
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";
import { ArrowRight, CheckCircle2, Shield, Heart, Award } from "lucide-react";
import { Building2, TrendingUp, Tag } from "lucide-react";
import { fetchCases, fetchNews, type CaseItem, type NewsItem } from "@/lib/microcms";

function getCategoryColor(category?: string): string {
  const map: Record<string, string> = {
    "セールスプロモーション": "bg-[#C8102E]",
    "イベント・キャンペーン": "bg-[#1A4B8C]",
    "店頭販促": "bg-[#2D7D46]",
    "デジタルマーケティング": "bg-[#7B3FA0]",
  };
  return map[category ?? ""] ?? "bg-[#3D3D3D]";
}

// Intersection observer hook for scroll animations
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function FadeIn({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(24px)",
        transition: `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

export default function Home() {
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [cmsCases, setCmsCases] = useState<CaseItem[]>([]);
  const [latestNews, setLatestNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setHeroLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    fetchCases(3)
      .then((res) => setCmsCases(res.contents))
      .catch(() => setCmsCases([]));
  }, []);

  useEffect(() => {
    fetchNews(5)
      .then((res) => setLatestNews(res.contents))
      .catch(() => setLatestNews([]))
      .finally(() => setNewsLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">

        {/* ===== HERO ===== */}
        <section
          className="relative min-h-screen flex items-center bg-cover bg-center"
          style={{ backgroundImage: "url('/manus-storage/hero_bg_new_c43e5115.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#1a1a1a]/85 via-[#1a1a1a]/60 to-transparent" />
          <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10 w-full pt-[72px]">
            <div
              style={{
                opacity: heroLoaded ? 1 : 0,
                transform: heroLoaded ? "translateY(0)" : "translateY(30px)",
                transition: "opacity 0.9s ease 0.2s, transform 0.9s ease 0.2s",
              }}
            >
              <p className="text-[11px] font-bold tracking-[0.3em] text-[#C8102E] mb-4">LIV PROMOTION</p>
              <h1 className="text-[42px] lg:text-[60px] font-black text-white leading-[1.2] mb-6">
                セールスと集客が<br />できれば、<br />
                <span className="text-[#C8102E]">怖いものはない。</span>
              </h1>
              <p className="text-[15px] text-white/75 leading-relaxed max-w-[480px] mb-10">
                リブプロモーションは、セールスプロモーション・Web制作・人材育成の3つの軸で、企業の売上と集客を支援します。
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/services">
                  <button className="flex items-center gap-2 bg-[#C8102E] text-white text-[14px] font-bold px-8 py-4 tracking-[0.08em] hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200">
                    サービスを見る <ArrowRight size={16} />
                  </button>
                </Link>
                <Link href="/contact">
                  <button className="flex items-center gap-2 border border-white text-white text-[14px] font-bold px-8 py-4 tracking-[0.08em] hover:bg-white hover:text-[#3D3D3D] transition-all duration-200">
                    無料相談を申し込む
                  </button>
                </Link>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
            <span className="text-[10px] text-white/50 tracking-[0.2em]">SCROLL</span>
            <div className="w-[1px] h-12 bg-gradient-to-b from-white/50 to-transparent animate-pulse" />
          </div>
        </section>

        {/* ===== TARGET NAVIGATION ===== */}
        <section className="bg-[#3D3D3D]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#555]">
              {[
              { label: "知りたい", sub: "サービス・料金を見る", href: "/services" },
              { label: "一緒に働きたい", sub: "採用情報を見る", href: "/recruit" },
              { label: "規律を見たい", sub: "ガバナンスを確認する", href: "/governance" },
              ].map((item) => (
                <Link key={item.href} href={item.href}>
                  <div className="group px-6 py-6 hover:bg-[#C8102E] transition-colors duration-200 cursor-pointer">
                    <p className="text-[13px] font-bold text-white group-hover:text-white">{item.label}</p>
                    <p className="text-[11px] text-[#aaa] group-hover:text-white/80 mt-1 flex items-center gap-1">
                      {item.sub} <ArrowRight size={10} />
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ===== NEWS ===== */}
        <section className="py-10 border-b border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <span className="text-[10px] font-bold tracking-[0.25em] text-[#C8102E]">NEWS</span>
                <span className="text-[16px] font-black text-[#1A1A1A]">お知らせ</span>
              </div>
              <Link href="/news">
                <span className="flex items-center gap-1 text-[12px] font-bold text-[#C8102E] hover:gap-2 transition-all whitespace-nowrap">
                  すべて見る <ArrowRight size={12} />
                </span>
              </Link>
            </div>
            {newsLoading ? (
              <div className="py-4 text-center text-[13px] text-[#999]">読み込み中...</div>
            ) : latestNews.length === 0 ? (
              <div className="py-4 text-center text-[13px] text-[#999]">現在、お知らせはありません。</div>
            ) : (
              <div className="divide-y divide-[#E0E0E0]">
                {latestNews.map((news) => (
                  <Link key={news.id} href={`/news/${news.id}`}>
                    <div className="flex items-center gap-4 py-3 hover:bg-[#F7F7F7] transition-colors px-2 -mx-2 cursor-pointer group">
                      <span className="text-[12px] text-[#999] shrink-0 font-mono w-[90px]">
                        {news.publishedAt
                          ? new Date(news.publishedAt).toLocaleDateString("ja-JP", {
                              year: "numeric",
                              month: "2-digit",
                              day: "2-digit",
                            }).replace(/\//g, ".")
                          : ""}
                      </span>
                      {news.category && (
                        <span className="text-[11px] font-bold text-[#C8102E] border border-[#C8102E] px-2 py-0.5 shrink-0 whitespace-nowrap">
                          {news.category}
                        </span>
                      )}
                      <span className="text-[14px] text-[#1A1A1A] flex-1 truncate group-hover:text-[#C8102E] transition-colors">
                        {news.title}
                      </span>
                      <ArrowRight size={14} className="text-[#C8102E] shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ===== SERVICES ===== */}
        <section className="py-20">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <FadeIn>
              <SectionHeading en="SERVICE" ja="3つのサービスで、売上と集客を支援" />
            </FadeIn>
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-0 border border-[#E0E0E0]">
             {[
               {
                 num: "01",
                  title: "売れるセールスプロモーション",
                  titleNode: (<><span className="text-[#C8102E] text-[22px] font-black">売れる</span>セールスプロモーション</>),
                 sub: "Sales Promotion",
                 desc: "携帯キャリアショップ向けのイベント企画・運営。販売員育成から当日運営まで一括対応。",
                  image: "/manus-storage/service_sales_580a1afe.jpg",
                },
               {
                 num: "02",
                  title: "売れるホームページ制作・運用",
                  titleNode: (<><span className="text-[#C8102E] text-[22px] font-black">売れる</span>ホームページ制作・運用</>),
                 sub: "Web Production",
                 desc: "初期制作費0円・月額1万円〜の集客ホームページ。SEO対策・更新・分析まで代行。",
                  image: "/manus-storage/service_web_fe02ed0a.jpg",
                },
               {
                 num: "03",
                  title: "売れる人材育成",
                  titleNode: (<><span className="text-[#C8102E] text-[22px] font-black">売れる</span>人材育成</>),
                 sub: "HR Development",
                  desc: "ニューロマーケティング認定コンサルタントが、脳科学に基づく再現性の高い営業スキルを体系的に伝承します。",
                  image: "/manus-storage/recruit_team_fixed_e7858a31.png",
                },
              ].map((s, i) => (
                <FadeIn key={s.num} delay={i * 100} className="border-r border-[#E0E0E0] last:border-r-0 group">
                  <div className="overflow-hidden">
                    <img
                      src={s.image}
                   alt={s.title}
                      className="w-full h-[200px] object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-8">
                    <span className="text-[40px] font-black text-[#E0E0E0] leading-none">{s.num}</span>
                    <p className="text-[10px] font-bold tracking-[0.15em] text-[#C8102E] mt-2">{s.sub}</p>
                    <h3 className="text-[17px] font-bold text-[#3D3D3D] mt-1 mb-3">{s.titleNode}</h3>
                    <p className="text-[13px] text-[#666] leading-relaxed">{s.desc}</p>
                    <Link href="/services">
                      <span className="inline-flex items-center gap-1 mt-5 text-[12px] font-bold text-[#C8102E] hover:gap-2 transition-all">
                        詳しく見る <ArrowRight size={12} />
                      </span>
                    </Link>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ===== TRUST BADGES ===== */}
        <section className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <FadeIn>
              <SectionHeading en="TRUST & CREDENTIALS" ja="信頼に関わる取組" align="center" />
            </FadeIn>
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: <Shield size={28} className="text-[#C8102E]" />, title: "プライバシーマーク", sub: "Pマーク取得企業" },
                { icon: <Heart size={28} className="text-[#C8102E]" />, title: "ひろしま健康経営", sub: "健康づくり優良事業所" },
                { icon: <Award size={28} className="text-[#C8102E]" />, title: "みらい創出活動", sub: "施設への書籍寄贈" },
                { icon: <CheckCircle2 size={28} className="text-[#C8102E]" />, title: "DX推進戦略", sub: "デジタル化推進企業" },
              ].map((badge, i) => (
                <FadeIn key={badge.title} delay={i * 80}>
                  <div className="bg-white border border-[#E0E0E0] p-6 text-center hover:shadow-md transition-shadow">
                    <div className="flex justify-center mb-3">{badge.icon}</div>
                    <p className="text-[14px] font-bold text-[#3D3D3D]">{badge.title}</p>
                    <p className="text-[12px] text-[#999] mt-1">{badge.sub}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ===== CASE STUDIES ===== */}
        <section className="py-20">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <FadeIn>
              <div className="flex items-end justify-between mb-12">
                <SectionHeading en="CASE STUDIES" ja="導入事例・お客様の声" />
                <Link href="/cases">
                  <span className="hidden md:flex items-center gap-1 text-[12px] font-bold text-[#C8102E] hover:gap-2 transition-all">
                    すべての事例を見る <ArrowRight size={12} />
                  </span>
                </Link>
              </div>
            </FadeIn>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {cmsCases.length > 0 ? (
                cmsCases.map((c, i) => (
                  <FadeIn key={c.id} delay={i * 100}>
                    <div className="group bg-white border border-[#E8E8E8] hover:border-[#C8102E] hover:shadow-xl transition-all duration-300 flex flex-col">
                      {c.image ? (
                        <div className="relative overflow-hidden aspect-[16/9] bg-[#F0F0F0]">
                          <img
                            src={`${c.image.url}?w=640&q=80`}
                            alt={c.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            loading="lazy"
                          />
                          {c.category && (
                            <div className={`absolute top-3 left-3 px-2.5 py-1 flex items-center gap-1 text-white ${getCategoryColor(c.category)}`}>
                              <Tag size={9} className="opacity-80" />
                              <span className="text-[10px] font-bold tracking-[0.1em]">{c.category}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className={`px-5 py-3 flex items-center justify-between text-white ${getCategoryColor(c.category)}`}>
                          <div className="flex items-center gap-2">
                            <Tag size={11} className="opacity-80" />
                            <span className="text-[11px] font-bold tracking-[0.12em]">{c.category ?? "導入事例"}</span>
                          </div>
                          {c.industry && <span className="text-[10px] opacity-75">{c.industry}</span>}
                        </div>
                      )}
                      {c.result && (
                        <div className="px-5 pt-4 pb-2 border-b border-[#F0F0F0]">
                          <div className="flex items-center gap-1 mb-1">
                            <TrendingUp size={12} className="text-[#C8102E]" />
                            <span className="text-[10px] font-bold text-[#C8102E] tracking-[0.1em]">RESULT</span>
                          </div>
                          <p className="text-[24px] font-black text-[#1A1A1A] leading-tight">{c.result}</p>
                        </div>
                      )}
                      <div className="px-5 py-4 flex-1 flex flex-col gap-2">
                        <div className="flex items-center gap-1">
                          <Building2 size={12} className="text-[#999]" />
                          <span className="text-[11px] text-[#888]">{c.client}</span>
                        </div>
                        <p className="text-[14px] font-bold text-[#1A1A1A] group-hover:text-[#C8102E] transition-colors leading-snug">{c.title}</p>
                        <p className="text-[12px] text-[#666] leading-relaxed line-clamp-2">{c.summary}</p>
                      </div>
                    </div>
                  </FadeIn>
                ))
              ) : (
                [
                  { cat: "セールスプロモーション", result: "来店数150%増", client: "携帯キャリアショップ A社" },
                  { cat: "ホームページ制作", result: "問い合わせ数9倍", client: "地域サービス業 B社" },
                  { cat: "人材育成", result: "売上前年比120%", client: "小売チェーン C社" },
                ].map((c, i) => (
                  <FadeIn key={c.client} delay={i * 100}>
                    <div className="group bg-white border border-[#E8E8E8] hover:border-[#C8102E] hover:shadow-xl transition-all duration-300">
                      <div className={`px-5 py-3 flex items-center gap-2 text-white ${getCategoryColor(c.cat)}`}>
                        <Tag size={11} className="opacity-80" />
                        <span className="text-[11px] font-bold tracking-[0.12em]">{c.cat}</span>
                      </div>
                      <div className="px-5 pt-4 pb-2 border-b border-[#F0F0F0]">
                        <div className="flex items-center gap-1 mb-1">
                          <TrendingUp size={12} className="text-[#C8102E]" />
                          <span className="text-[10px] font-bold text-[#C8102E] tracking-[0.1em]">RESULT</span>
                        </div>
                        <p className="text-[24px] font-black text-[#1A1A1A] leading-tight">{c.result}</p>
                      </div>
                      <div className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <Building2 size={12} className="text-[#999]" />
                          <span className="text-[11px] text-[#888]">{c.client}</span>
                        </div>
                      </div>
                    </div>
                  </FadeIn>
                ))
              )}
            </div>
          </div>
        </section>

        {/* ===== RECRUIT TEASER ===== */}
        <section
          className="relative py-24 bg-cover bg-center"
          style={{ backgroundImage: "url('/manus-storage/recruit_team_fixed_e7858a31.png')" }}
        >
          <div className="absolute inset-0 bg-[#3D3D3D]/80" />
          <div className="relative max-w-[1280px] mx-auto px-6 lg:px-10">
            <FadeIn>
              <SectionHeading en="RECRUIT" ja="一緒に働く仲間を募集しています" light />
              <p className="mt-4 text-[14px] text-white/75 max-w-[500px] leading-relaxed mb-8">
                副業・起業バックアップ制度あり。自分の足で立って歩く力を、リブプロモーションで身につけませんか。
              </p>
              <Link href="/recruit">
                <button className="flex items-center gap-2 border border-white text-white text-[14px] font-bold px-8 py-4 hover:bg-white hover:text-[#3D3D3D] transition-all duration-200">
                  採用情報を見る <ArrowRight size={16} />
                </button>
              </Link>
            </FadeIn>
          </div>
        </section>

        {/* ===== CSR ===== */}
        <section className="py-20 bg-[#F7F7F7]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <FadeIn>
              <SectionHeading en="SOCIAL CONTRIBUTION" ja="みらい創出活動" />
            </FadeIn>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
              <FadeIn delay={100}>
                <div className="bg-white border border-[#E0E0E0] p-8 flex gap-6">
                  <div className="w-1 bg-[#C8102E] shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E] mb-2">CHARITY</p>
                    <h4 className="text-[17px] font-bold text-[#3D3D3D] mb-3">児童養護施設への書籍寄贈</h4>
                    <p className="text-[13px] text-[#666] leading-relaxed">「こども未来応援団」として、広島県内の児童養護施設に書籍を寄贈。施設より感謝状を受領しています。</p>
                  </div>
                </div>
              </FadeIn>
              <FadeIn delay={200}>
                <div className="bg-white border border-[#E0E0E0] p-8 flex gap-6">
                  <div className="w-1 bg-[#3D3D3D] shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.15em] text-[#3D3D3D] mb-2">HEALTH MANAGEMENT</p>
                    <h4 className="text-[17px] font-bold text-[#3D3D3D] mb-3">ひろしま健康経営への取り組み</h4>
                    <p className="text-[13px] text-[#666] leading-relaxed">協会けんぽ「ひろしま健康経営」健康づくり優良事業所として認定。従業員の心身の健康を守り、活き活きと働ける職場環境を実現しています。</p>
                  </div>
                </div>
              </FadeIn>
            </div>
            <FadeIn delay={300}>
              <div className="mt-4 text-right">
                <Link href="/csr">
                  <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#C8102E] hover:gap-2 transition-all">
                    みらい創出活動の詳細 <ArrowRight size={12} />
                  </span>
                </Link>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ===== CTA ===== */}
        <section className="py-20 bg-[#F7F7F7] border-t border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-10">
              <FadeIn>
                <div>
                  <p className="text-[11px] font-bold tracking-[0.3em] text-[#C8102E] mb-3">CONTACT</p>
                  <h2 className="text-[28px] lg:text-[34px] font-black text-[#3D3D3D] mb-3">
                    売上・集客の課題、<br />一緒に解決しましょう。
                  </h2>
                  <p className="text-[14px] text-[#666] max-w-[460px] leading-relaxed">
                    サービス内容・費用・対応範囲について、まず話を聞くだけでも構いません。
                  </p>
                </div>
              </FadeIn>
              <FadeIn delay={150}>
                <div className="flex flex-col gap-3 shrink-0">
                  <Link href="/contact">
                    <button className="flex items-center gap-2 bg-[#C8102E] text-white text-[14px] font-black px-10 py-4 tracking-[0.08em] hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200">
                      相談・見積りを依頼する <ArrowRight size={16} />
                    </button>
                  </Link>
                  <Link href="/faq">
                    <button className="flex items-center gap-2 border border-[#3D3D3D] text-[#3D3D3D] text-[13px] font-bold px-10 py-3 hover:bg-[#3D3D3D] hover:text-white transition-all duration-200">
                      よくある質問を見る <ArrowRight size={14} />
                    </button>
                  </Link>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* アクセスマップ */}
        <section className="bg-[#F7F7F7] border-t border-[#E0E0E0]">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.2em] text-[#C8102E] mb-1">ACCESS</p>
                <h2 className="text-[20px] font-black text-[#1A1A1A]">会社へのアクセス</h2>
              </div>
              <div className="text-right">
                <p className="text-[13px] font-bold text-[#3D3D3D]">リブプロモーション株式会社</p>
                <p className="text-[12px] text-[#888] mt-1">〒730-0051 広島県広島市中区大手町一丁目7番21号<br className="hidden md:block" /> THE CUBE OTEMACHI 302号室</p>
              </div>
            </div>
            <div className="overflow-hidden border border-[#E0E0E0]">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3239.051878877329!2d132.45357031594624!3d34.39403222706039!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x355aa34a2435cc01%3A0xe2397ceba46b8891!2z44CSNzMwLTAwNTIg5bqD5bO255yM5bqD5bO25biC5Lit5Yy65aSn5omL55S677yS!5e0!3m2!1sja!2sjp!4v1706900000000!5m2!1sja!2sjp"
                width="100%"
                height="400"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="リブプロモーション株式会社 アクセスマップ"
              />
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  );
}

/**
 * Footer Component — Precision White design
 * Dark charcoal background, white text, red accent
 */
import { Link } from "wouter";
import { Youtube, BookOpen, Mic, Twitter, Instagram } from "lucide-react";

const snsLinks = [
  { icon: Twitter, href: "https://twitter.com/livpromotion", label: "X (Twitter)" },
  { icon: Youtube, href: "https://www.youtube.com/@livpromotion", label: "YouTube" },
  { icon: Instagram, href: "https://www.instagram.com/livpromotion", label: "Instagram" },
  { icon: BookOpen, href: "https://note.com/livpromotion", label: "note" },
  { icon: Mic, href: "https://voicy.jp/channel/livpromotion", label: "Voicy" },
];

export default function Footer() {
  return (
    <footer className="bg-[#3D3D3D] text-white">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <img
              src="/manus-storage/logo_65a155b4.png"
              alt="Liv Promotion"
              className="h-8 w-auto brightness-0 invert mb-4"
            />
            <p className="text-[13px] text-[#aaa] leading-relaxed">
              セールスと集客ができれば、<br />怖いものはない。
            </p>
            {/* SNS Links */}
            <div className="mt-6 flex items-center gap-3 flex-wrap">
              {snsLinks.map((sns) => (
                <a
                  key={sns.label}
                  href={sns.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={sns.label}
                  className="w-8 h-8 border border-[#555] flex items-center justify-center hover:border-[#C8102E] hover:text-[#C8102E] transition-colors"
                >
                  <sns.icon size={14} />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E] mb-4">SERVICE</h4>
            <ul className="space-y-2">
              {["セールスプロモーション事業", "ホームページ制作・運用代行", "VMD指導・人材育成代行"].map((s) => (
                <li key={s}>
                  <Link href="/services" className="text-[13px] text-[#ccc] hover:text-white transition-colors">
                    {s}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E] mb-4">COMPANY</h4>
            <ul className="space-y-2">
              {[
                { label: "企業情報", href: "/company" },
                { label: "社会貢献活動", href: "/csr" },
                { label: "ガバナンス", href: "/governance" },
                { label: "採用情報", href: "/recruit" },
                { label: "メディア・取材", href: "/media" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-[13px] text-[#ccc] hover:text-white transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-[11px] font-bold tracking-[0.15em] text-[#C8102E] mb-4">CONTACT</h4>
            <p className="text-[13px] text-[#aaa] mb-4">お気軽にご相談ください</p>
            <Link href="/contact">
              <button className="border border-white text-white text-[12px] font-bold tracking-[0.08em] px-5 py-2.5 hover:bg-white hover:text-[#3D3D3D] transition-all duration-200">
                お問い合わせ
              </button>
            </Link>
            <div className="mt-6 space-y-1">
              <Link href="/faq" className="block text-[12px] text-[#aaa] hover:text-white transition-colors">よくある質問</Link>
              <Link href="/privacy-policy" className="block text-[12px] text-[#aaa] hover:text-white transition-colors">プライバシーポリシー</Link>
              <Link href="/security-policy" className="block text-[12px] text-[#aaa] hover:text-white transition-colors">情報セキュリティ基本方針</Link>
              <Link href="/dx-strategy" className="block text-[12px] text-[#aaa] hover:text-white transition-colors">DX推進戦略</Link>
              <Link href="/media" className="block text-[12px] text-[#aaa] hover:text-white transition-colors">メディア・取材窓口</Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#555] flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[12px] text-[#888]">
            〒730-0051 広島県広島市中区大手町一丁目7番21号 THE CUBE OTEMACHI 302号室
          </p>
          <p className="text-[12px] text-[#888]">
            © {new Date().getFullYear()} Liv Promotion Co., Ltd. All Rights Reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

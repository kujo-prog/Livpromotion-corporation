/**
 * Header Component — Precision White design
 * White background, logo left, nav right, red Contact CTA
 * Scrolled: adds shadow, stays white
 */
import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Menu, X } from "lucide-react";

const navItems = [
  { label: "サービス案内", labelEn: "SERVICE", href: "/services" },
  { label: "導入事例", labelEn: "CASES", href: "/cases" },
  { label: "採用情報", labelEn: "RECRUIT", href: "/recruit" },
  { label: "企業情報", labelEn: "COMPANY", href: "/company" },
  { label: "社会活動", labelEn: "CSR", href: "/csr" },
  { label: "よくある質問", labelEn: "FAQ", href: "/faq" },
  { label: "メディア", labelEn: "MEDIA", href: "/media" },
  { label: "お知らせ", labelEn: "NEWS", href: "/news" },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white shadow-sm" : "bg-white"
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex items-center justify-between h-[72px]">
        {/* Logo */}
        <Link href="/">
          <img
            src="/manus-storage/logo_65a155b4.png"
            alt="Liv Promotion"
            className="h-9 w-auto"
          />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex flex-col items-center gap-0.5 transition-colors duration-200 ${
                location === item.href ? "text-[#C8102E]" : "text-[#3D3D3D] hover:text-[#C8102E]"
              }`}
            >
              <span className="text-[10px] font-bold tracking-[0.15em] text-[#666]">{item.labelEn}</span>
              <span className="text-[13px] font-medium relative">
                {item.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-[2px] bg-[#C8102E] transition-all duration-300 ${
                    location === item.href ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </span>
            </Link>
          ))}
          <Link href="/contact">
            <button className="ml-4 bg-[#C8102E] text-white text-[13px] font-bold tracking-[0.08em] px-6 py-2.5 hover:bg-[#A00D24] active:scale-[0.97] transition-all duration-200">
              お問い合わせ
            </button>
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="lg:hidden text-[#3D3D3D] p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="メニュー"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-[#E0E0E0] shadow-lg">
          <nav className="max-w-[1280px] mx-auto px-6 py-4 flex flex-col gap-0">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center justify-between py-4 border-b border-[#E0E0E0] text-[#3D3D3D] hover:text-[#C8102E] transition-colors"
              >
                <span className="text-[15px] font-medium">{item.label}</span>
                <span className="text-[11px] text-[#999] tracking-widest">{item.labelEn}</span>
              </Link>
            ))}
            <Link href="/contact" className="mt-4">
              <button className="w-full bg-[#C8102E] text-white text-[14px] font-bold py-3 tracking-[0.08em]">
                お問い合わせ
              </button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

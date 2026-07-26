import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionHeading from "@/components/SectionHeading";

export default function Csr() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pt-[72px]">
        <div className="bg-[#F7F7F7] py-16">
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
            <SectionHeading en="SOCIAL CONTRIBUTION" ja="社会貢献活動" />
            <p className="mt-4 text-[14px] text-[#666] max-w-[700px] leading-relaxed">
              リブプロモーションは、事業活動を通じた社会への貢献を重要な経営方針の一つとして位置づけています。
            </p>
          </div>
        </div>
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="border border-[#E0E0E0] overflow-hidden hover:shadow-lg transition-shadow">
              <div className="bg-[#C8102E] px-6 py-4">
                <span className="text-[11px] font-bold tracking-[0.15em] text-white">CHARITY</span>
              </div>
              <div className="p-8">
                <h3 className="text-[18px] font-bold text-[#3D3D3D] mb-4">児童養護施設への書籍寄贈</h3>
                <p className="text-[14px] text-[#666] leading-relaxed mb-4">
                  「こども未来応援団」の一環として、広島県内の児童養護施設に書籍を寄贈しています。子どもたちの学びと夢を応援するため、毎年継続的に実施しています。
                </p>
                <div className="bg-[#F7F7F7] p-4 mt-4">
                  <p className="text-[12px] text-[#999] mb-1">感謝状受領</p>
                  <p className="text-[13px] text-[#3D3D3D] font-medium">施設より感謝状を受領しています</p>
                </div>
              </div>
            </div>
            <div className="border border-[#E0E0E0] overflow-hidden hover:shadow-lg transition-shadow">
              <div className="bg-[#3D3D3D] px-6 py-4">
                <span className="text-[11px] font-bold tracking-[0.15em] text-white">HEALTH MANAGEMENT</span>
              </div>
              <div className="p-8">
                <h3 className="text-[18px] font-bold text-[#3D3D3D] mb-4">健康経営への取り組み</h3>
                <p className="text-[14px] text-[#666] leading-relaxed mb-4">
                  経済産業省が認定する「健康経営優良法人」に認定されています。従業員の心身の健康を守り、活き活きと働ける職場環境の実現に取り組んでいます。
                </p>
                <div className="bg-[#F7F7F7] p-4 mt-4">
                  <p className="text-[12px] text-[#999] mb-1">認定</p>
                  <p className="text-[13px] text-[#3D3D3D] font-medium">健康経営優良法人（経済産業省認定）</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}


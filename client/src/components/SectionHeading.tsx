/**
 * SectionHeading — Precision White design
 * English label (small, red underline) + Japanese heading
 */
interface SectionHeadingProps {
  en: string;
  ja: string;
  align?: "left" | "center";
  light?: boolean;
  as?: "h1" | "h2";
}

export default function SectionHeading({ en, ja, align = "left", light = false, as: Tag = "h2" }: SectionHeadingProps) {
  return (
    <div className={`${align === "center" ? "text-center" : "text-left"}`}>
      <span className={`inline-block text-[11px] font-bold tracking-[0.2em] mb-2 ${light ? "text-[#C8102E]" : "text-[#C8102E]"}`}>
        {en}
        <span className="block h-[2px] bg-[#C8102E] mt-1 w-full" />
      </span>
      <Tag className={`text-[26px] lg:text-[32px] font-bold leading-tight mt-1 ${light ? "text-white" : "text-[#3D3D3D]"}`}>
        {ja}
      </Tag>
    </div>
  );
}

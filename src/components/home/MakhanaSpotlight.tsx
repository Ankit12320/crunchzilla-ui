import Image from "next/image";
import Icon from "@/components/common/Icon";
import WindowReveal from "@/components/common/WindowReveal";
import { MAKHANA_STATS } from "@/constants/home";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { buildProductCardWhatsAppLink } from "@/lib/whatsapp";

export default function MakhanaSpotlight() {
  return (
    <section className="w-full bg-primary py-14 sm:py-20 text-pure-parchment border-y border-[#33456a]">
      <div className="container-page">
        <WindowReveal type="section" className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Visual */}
          <div className="relative order-2 lg:order-1 lg:col-span-6">
            <div className="relative overflow-hidden rounded-[12px] bg-pure-parchment p-2 shadow-lg border border-white/15">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-surface-container">
                <Image
                  src={IMAGES.products.makhanaPackets}
                  alt="Crunchzilla Mithila Makhana pouches with fresh plate and bowl of foxnuts"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/70 via-transparent to-transparent pointer-events-none" />
                <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-[10px] bg-pure-parchment/95 p-3.5 shadow-md border border-outline-variant">
                  <div>
                    <p className="text-label-xs uppercase tracking-wider text-roasted-terracotta font-bold">
                      Nutrient Spotlight
                    </p>
                    <p className="font-display text-title-md font-bold text-primary">
                      100% Air Roasted • Zero Palm Oil
                    </p>
                  </div>
                  <Icon name="eco" className="text-[26px] text-secondary" />
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="order-1 flex flex-col items-start gap-6 lg:order-2 lg:col-span-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 font-hand text-[26px] font-bold text-warm-amber">
              <span>Crunchy</span>
              <span>•</span>
              <span>Clean</span>
              <span>•</span>
              <span>Nutrient-Rich</span>
            </div>
            <h2 className="font-display text-headline-lg-mobile font-semibold tracking-tight text-pure-parchment md:text-headline-lg">
              Makhana: <em className="italic text-warm-amber">India’s Original Superfood</em>
            </h2>
          </div>

          <p className="text-body-lg text-[#c7cedc] leading-relaxed">
            {SITE.name} brings you this timeless ingredient in its most authentic form: light,
            nutrient-rich, and full of natural goodness. High in protein and calcium, low in fat,
            and completely gluten-free, Makhana is more than food, it’s a reflection of India’s
            age-old belief that health begins with purity.
          </p>

          <div className="grid w-full grid-cols-2 gap-3.5 py-2 sm:grid-cols-4">
            {MAKHANA_STATS.map(({ value, label }) => (
              <div
                key={label}
                className="rounded-[10px] bg-white/10 border border-white/15 p-3.5 text-center transition-all duration-200 hover:bg-white/15"
              >
                <span className="block font-display text-headline-sm font-bold text-warm-amber">
                  {value}
                </span>
                <span className="text-label-xs uppercase tracking-wider text-[#c7cedc] font-semibold">
                  {label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <a
              href={buildProductCardWhatsAppLink({
                name: "Artisanal Super Premium Makhana 6+ HP",
                variantLabel: "500 gm Jumbo",
                price: 800,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-[6px] bg-warm-amber px-7 py-3.5 text-title-sm font-bold text-primary shadow-xs transition-all duration-200 hover:bg-[#c78e28] active:scale-95"
            >
              <Icon name="chat" className="text-[18px]" />
              Order Makhana on WhatsApp
            </a>
            <span className="flex items-center gap-1.5 text-body-sm font-medium text-[#c7cedc]">
              <Icon name="check_circle" className="text-[18px] text-warm-amber" />
              Harvested in Bihar&apos;s pristine wetlands
            </span>
          </div>
        </div>
      </WindowReveal>
    </div>
  </section>
);
}

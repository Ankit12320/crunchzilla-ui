import Image from "next/image";
import Icon from "@/components/common/Icon";
import WindowReveal from "@/components/common/WindowReveal";
import { MAKHANA_STATS } from "@/constants/home";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { buildProductCardWhatsAppLink } from "@/lib/whatsapp";

export default function MakhanaSpotlight() {
  return (
    <section className="relative w-full overflow-hidden bg-charcoal-bark py-16 sm:py-22 text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#7c5cff]/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#22d3ee]/20 blur-3xl" />

      <div className="container-page relative z-10">
        <WindowReveal type="section" className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Visual */}
          <div className="relative order-2 lg:order-1 lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl bg-white/10 p-2.5 shadow-2xl border border-white/15 backdrop-blur-md">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-charcoal-bark">
                <Image
                  src={IMAGES.hero.makhanaChai}
                  alt="Makhana foxnuts served alongside hot Indian spiced chai"
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-bark/80 via-transparent to-transparent pointer-events-none" />
                <div className="glass-strong absolute right-4 bottom-4 left-4 flex items-center justify-between rounded-2xl p-3.5 shadow-glass">
                  <div>
                    <p className="text-label-xs uppercase tracking-wider text-primary font-bold">
                      Nutrient Spotlight
                    </p>
                    <p className="font-display text-title-md font-bold text-on-surface">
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
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-label-sm font-semibold text-[#22d3ee]">
              <span>Crunchy</span>
              <span>•</span>
              <span>Clean</span>
              <span>•</span>
              <span>Nutrient-Rich</span>
            </div>
            <h2 className="font-display text-headline-lg-mobile font-extrabold tracking-tight text-white md:text-headline-lg">
              Makhana: <span className="aurora-text">India’s Original Superfood</span>
            </h2>
          </div>

          <p className="text-body-lg text-[#b1b8c4] leading-relaxed">
            {SITE.name} brings you this timeless ingredient in its most authentic form: light,
            nutrient-rich, and full of natural goodness. High in protein and calcium, low in fat,
            and completely gluten-free, Makhana is more than food, it’s a reflection of India’s
            age-old belief that health begins with purity.
          </p>

          <div className="grid w-full grid-cols-2 gap-3.5 py-2 sm:grid-cols-4">
            {MAKHANA_STATS.map(({ value, label }) => (
              <div
                key={label}
                className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center backdrop-blur-md transition-all duration-200 hover:bg-white/10"
              >
                <span className="block font-display text-headline-sm font-extrabold aurora-text">
                  {value}
                </span>
                <span className="text-label-xs uppercase tracking-wider text-[#b1b8c4] font-semibold">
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
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2457f5] via-[#7c5cff] to-[#22d3ee] px-7 py-3.5 text-title-sm font-bold text-white shadow-glow transition-all duration-300 hover:shadow-glass-hover active:scale-95"
            >
              <Icon name="chat" className="text-[18px]" />
              Order Makhana on WhatsApp
            </a>
            <span className="flex items-center gap-1.5 text-body-sm font-medium text-[#b1b8c4]">
              <Icon name="check_circle" className="text-[18px] text-[#22d3ee]" />
              Harvested in Bihar&apos;s pristine wetlands
            </span>
          </div>
        </div>
      </WindowReveal>
    </div>
  </section>
);
}

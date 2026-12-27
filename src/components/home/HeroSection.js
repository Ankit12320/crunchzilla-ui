import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import {
  HERO_CUSTOMER_INITIALS,
  HERO_VALUE_PILLS,
  TONE_TEXT,
} from "@/constants/home";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";

const INITIAL_COLORS = [
  "bg-primary-fixed text-on-primary-fixed",
  "bg-secondary-fixed text-on-secondary-fixed",
  "bg-tertiary-fixed text-on-tertiary-fixed",
];

export default function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-surface py-10 md:py-16 lg:py-20 border-b border-outline-variant">
      <div className="container-page grid grid-cols-1 items-center gap-10 lg:grid-cols-12 relative z-10">
        {/* Left: storytelling & CTAs */}
        <div className="z-10 flex flex-col items-start gap-5 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full bg-pure-parchment border border-outline-variant p-1.5">
            <span className="rounded-full bg-roasted-terracotta px-3 py-1 text-label-sm uppercase tracking-wider text-pure-parchment font-bold">
              Authentic Bihar Heritage
            </span>
            <span className="px-2 text-label-sm font-medium text-on-surface-variant">
              Gaya • Mithila • Darbhanga • Bengaluru Express Delivery
            </span>
          </div>

          <div className="space-y-2.5">
            <h1 className="font-display text-display-mobile font-bold tracking-tight text-primary md:text-display">
              Authentic & Healthy Food Products from Bihar
            </h1>
            <p className="font-hand text-[26px] sm:text-[30px] font-semibold leading-snug text-roasted-terracotta">
              Traditional recipes made with care, authenticity, and everyday goodness.
            </p>
          </div>

          <p className="max-w-xl text-body-lg text-on-surface leading-relaxed">
            From winter festive Gaya Tilkut to daily roasted Chana Sattu and jumbo Mithila Makhana, {SITE.brandName} brings you
            Bihar’s authentic regional food delicacies fresh, chemical-free, and crafted with zero palm oil. Delivered fresh across Bangalore, Bihar, and all over India.
          </p>

          <div className="grid w-full grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
            {HERO_VALUE_PILLS.map(({ icon, label, tone }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-[10px] bg-pure-parchment border border-outline-variant px-3 py-2.5 shadow-[0_1px_2px_rgba(31,46,74,0.05)] transition-all duration-200 hover:border-roasted-terracotta hover:-translate-y-0.5"
              >
                <Icon
                  name={icon}
                  className={`text-[18px] ${TONE_TEXT[tone]}`}
                />
                <span className="text-label-sm font-semibold text-primary">{label}</span>
              </div>
            ))}
          </div>

          <div className="flex w-full flex-col sm:flex-row sm:flex-wrap items-center gap-3.5 pt-3">
            <a
              href="#bestsellers"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-[6px] bg-roasted-terracotta px-7 py-3.5 text-title-sm font-semibold text-pure-parchment shadow-xs transition-all duration-200 hover:bg-tertiary active:scale-95"
            >
              Explore Our Range
              <Icon name="arrow_downward" className="text-[18px]" />
            </a>
            <a
              href={whatsappLink(
                `Hi ${SITE.name}, I would like to order wholesome snacks.`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-[6px] bg-whatsapp-emerald px-6 py-3.5 text-title-sm font-semibold text-pure-parchment shadow-xs transition-all duration-200 hover:bg-secondary active:scale-95"
            >
              <Icon name="chat" className="text-[20px]" />
              Order on WhatsApp
            </a>
          </div>

          <div className="flex items-center gap-3 pt-2 text-body-sm text-on-surface-variant">
            <div className="flex -space-x-2">
              {HERO_CUSTOMER_INITIALS.map((initials, i) => (
                <span
                  key={initials}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ring-2 ring-surface ${INITIAL_COLORS[i]}`}
                >
                  {initials}
                </span>
              ))}
            </div>
            <p>
              Loved by <strong className="text-primary">{SITE.happyHouseholds} homes</strong> seeking
              pure hometown nostalgia.
            </p>
          </div>
        </div>

        {/* Right: visual stage */}
        <div className="relative flex justify-center lg:col-span-5">
          <div className="relative w-full max-w-lg">
            <Link
              href="/shop/gaya-tilkut"
              aria-label="View Gaya Tilkut (Handmade Gud) product details"
              className="group relative block overflow-hidden rounded-[14px] bg-pure-parchment p-2.5 shadow-[0_8px_24px_rgba(31,46,74,0.08)] border border-outline-variant transition-all duration-300 hover:border-roasted-terracotta"
            >
              <div className="relative h-80 w-full overflow-hidden rounded-[10px] bg-surface-container sm:h-96">
                <Image
                  src={IMAGES.hero.tilkut}
                  alt="Crunchzilla authentic handmade Gaya Tilkut presented in clay serveware"
                  fill
                  preload
                  unoptimized
                  sizes="(min-width: 1024px) 512px, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="absolute top-5 left-5 flex items-center gap-1.5 rounded bg-cardamom-light border border-[#dce8d2] px-3 py-1 text-label-sm font-semibold text-secondary shadow-xs">
                <Icon name="eco" className="text-[15px]" />
                100% Homemade Taste
              </div>
              <div className="mt-2.5 flex items-center justify-between gap-2 px-1.5 pb-0.5">
                <div className="min-w-0">
                  <p className="truncate font-display text-title-md font-bold text-primary">
                    Gaya Tilkut (Handmade Gud)
                  </p>
                  <p className="font-mono text-label-xs text-on-surface-variant">
                    500g ₹600 • 1kg ₹1260
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-roasted-terracotta px-3 py-1.5 text-label-xs font-bold text-pure-parchment transition-colors group-hover:bg-primary">
                  View
                  <Icon name="arrow_forward" className="text-[14px]" />
                </span>
              </div>
            </Link>

            {/* Overlapping Makhana card */}
            <div className="absolute top-[42%] -left-6 hidden w-48 -translate-y-1/2 rounded-[12px] bg-pure-parchment p-2 shadow-[0_12px_28px_rgba(31,46,74,0.14)] border border-outline-variant sm:-left-10 sm:block sm:w-56 transition-all duration-300 hover:scale-105">
              <div className="relative h-28 overflow-hidden rounded-[8px] bg-surface-container">
                <Image
                  src={IMAGES.products.makhanaPackets}
                  alt="Crunchzilla authentic Mithila Makhana pouches and bowl"
                  fill
                  sizes="224px"
                  className="object-cover"
                />
                <span className="absolute top-2 left-2 -rotate-3 rounded-[3px] bg-warm-amber px-2.5 py-0.5 font-hand text-[13px] font-bold text-primary shadow-xs">
                  Foxnut Crunch
                </span>
              </div>
              <p className="mt-2 px-1 text-title-sm font-bold text-on-surface">
                Artisanal Makhana
              </p>
              <p className="px-1 text-label-sm font-medium text-secondary">
                Slow roasted daily
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

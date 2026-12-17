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
    <section className="relative -mt-[4.75rem] w-full overflow-hidden bg-surface pt-[6.5rem] pb-14 md:pt-[7.5rem] md:pb-20 lg:pb-24">
      {/* Aurora mesh & subtle dot-grid backdrop (atcsoft aesthetic) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-[18%] -top-[28%] h-[40rem] w-[40rem] rounded-full bg-[#7c5cff]/25 blur-3xl opacity-70" />
        <div className="absolute -right-[14%] -top-[18%] h-[34rem] w-[34rem] rounded-full bg-[#22d3ee]/22 blur-3xl opacity-60" />
        <div className="absolute -bottom-[28%] left-1/4 h-[34rem] w-[34rem] rounded-full bg-[#f472b6]/15 blur-3xl opacity-50" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(26,29,36,0.08) 1px, transparent 0)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 75% 65% at 50% 40%, #000 30%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 50% 40%, #000 30%, transparent 80%)",
        }}
      />

      <div className="container-page grid grid-cols-1 items-center gap-10 lg:grid-cols-12 relative z-10">
        {/* Left: storytelling & CTAs */}
        <div className="z-10 flex flex-col items-start gap-5 lg:col-span-7">
          <div className="glass inline-flex flex-wrap items-center gap-2.5 rounded-full px-3.5 py-1.5 text-label-sm font-medium text-on-primary-fixed shadow-xs">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7c5cff] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gradient-to-br from-[#2457f5] to-[#7c5cff]" />
            </span>
            <span className="font-semibold text-primary">Authentic Bihar Heritage</span>
            <span className="hidden sm:inline text-outline">• Gaya • Mithila • Bengaluru Express</span>
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-display-mobile font-extrabold tracking-tight text-on-surface md:text-display">
              Authentic &amp; Healthy{" "}
              <span className="aurora-text">Food Products</span> from Bihar
            </h1>
            <p className="font-display text-title-lg font-medium text-on-surface-variant">
              Traditional recipes made with care, authenticity, and everyday goodness.
            </p>
          </div>

          <p className="max-w-xl text-body-lg text-on-surface-variant leading-relaxed">
            From winter festive Gaya Tilkut to daily roasted Chana Sattu and jumbo Mithila Makhana, {SITE.brandName} brings you
            Bihar’s authentic regional food delicacies fresh, chemical-free, and crafted with zero palm oil. Delivered fresh across Bangalore, Bihar, and all over India.
          </p>

          <div className="grid w-full grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
            {HERO_VALUE_PILLS.map(({ icon, label, tone }) => (
              <div
                key={label}
                className="glass flex items-center gap-2 rounded-2xl px-3 py-2.5 shadow-glass transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glass-hover"
              >
                <Icon
                  name={icon}
                  className={`text-[18px] ${TONE_TEXT[tone]}`}
                />
                <span className="text-label-sm font-semibold text-on-surface">{label}</span>
              </div>
            ))}
          </div>

          <div className="flex w-full flex-col sm:flex-row sm:flex-wrap items-center gap-3.5 pt-3">
            <a
              href="#bestsellers"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1a41cc] via-[#2457f5] to-[#7c5cff] px-7 py-3.5 text-title-sm font-semibold text-white shadow-glow transition-all duration-300 hover:-translate-y-0.5 hover:shadow-glass-hover active:scale-95"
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
              className="glass inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full px-6 py-3.5 text-title-sm font-semibold text-on-surface shadow-xs transition-all duration-300 hover:-translate-y-0.5 hover:bg-whatsapp-emerald hover:border-whatsapp-emerald hover:text-white active:scale-95"
            >
              <Icon name="chat" className="text-[20px] text-whatsapp-emerald" />
              Order on WhatsApp
            </a>
          </div>

          <div className="flex items-center gap-3 pt-2 text-body-sm text-on-surface-variant">
            <div className="flex -space-x-2">
              {HERO_CUSTOMER_INITIALS.map((initials, i) => (
                <span
                  key={initials}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ring-2 ring-white ${INITIAL_COLORS[i]}`}
                >
                  {initials}
                </span>
              ))}
            </div>
            <p>
              Loved by <strong className="text-on-surface">{SITE.happyHouseholds} homes</strong> seeking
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
              className="group glass relative block overflow-hidden rounded-3xl p-3 shadow-glass transition-all duration-500 hover:-translate-y-1 hover:shadow-glass-hover"
            >
              <div className="relative h-80 w-full overflow-hidden rounded-2xl bg-surface-container sm:h-96">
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
              <div className="glass-strong absolute top-6 left-6 flex items-center gap-1.5 rounded-full px-3 py-1 text-label-sm font-semibold text-secondary shadow-xs">
                <Icon name="eco" className="text-[15px]" />
                100% Homemade Taste
              </div>
              <div className="mt-3 flex items-center justify-between gap-2 px-1.5 pb-1">
                <div className="min-w-0">
                  <p className="truncate font-display text-title-md font-bold text-on-surface">
                    Gaya Tilkut (Handmade Gud)
                  </p>
                  <p className="font-mono text-label-xs text-outline">
                    500g ₹600 • 1kg ₹1260
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#1a41cc] to-[#7c5cff] px-3.5 py-1.5 text-label-xs font-bold text-white shadow-xs transition-transform group-hover:scale-105">
                  View
                  <Icon name="arrow_forward" className="text-[14px]" />
                </span>
              </div>
            </Link>

            {/* Overlapping Makhana card */}
            <div className="glass-strong absolute top-[42%] -left-6 hidden w-48 -translate-y-1/2 rounded-2xl p-2 shadow-glass sm:-left-10 sm:block sm:w-56 transition-all duration-300 hover:scale-105">
              <div className="relative h-28 overflow-hidden rounded-xl bg-surface-container">
                <Image
                  src={IMAGES.hero.makhanaChai}
                  alt="Makhana and chai snack pairing"
                  fill
                  sizes="224px"
                  className="object-cover"
                />
                <span className="absolute top-2 left-2 rounded-full bg-gradient-to-r from-[#2457f5] to-[#7c5cff] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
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

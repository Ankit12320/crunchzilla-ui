"use client";

import Image from "next/image";
import Icon from "@/components/common/Icon";
import MakhanaRain from "@/components/home/MakhanaRain";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";

export default function MakhanaHeroSection() {
  const scrollToExplore = () => {
    const el = document.getElementById("explore-makhana");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      aria-label="Artisanal Mithila Makhana Hero"
      className="relative w-full overflow-hidden bg-surface pt-8 pb-12 sm:pt-12 sm:pb-16 md:py-20 border-b border-outline-variant"
    >
      {/* Elegant Rain of Makhana Visual Effect */}
      <MakhanaRain />

      <div className="container-page relative z-20">
        {/* Minimal, High-End Centered Introduction */}
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <div
            style={{ animationDelay: "100ms" }}
            className="inline-flex items-center gap-2 font-hand text-[26px] sm:text-[32px] font-bold leading-none text-roasted-terracotta animate-window-card"
          >
            <Icon name="spa" className="text-[20px] text-secondary" />
            <span>Mithila Origin • 100% Hand-Harvested</span>
          </div>

          <h2
            style={{ animationDelay: "200ms" }}
            className="font-display text-display-mobile sm:text-headline-lg md:text-display font-bold tracking-tight text-primary animate-window-card"
          >
            Artisanal Mithila Makhana
          </h2>

          <span
            aria-hidden="true"
            className="mx-auto block h-[3px] w-14 rounded-sm bg-warm-amber"
          />

          <p
            style={{ animationDelay: "300ms" }}
            className="mx-auto max-w-2xl text-body-lg sm:text-title-md text-on-surface-variant font-normal leading-relaxed animate-window-card"
          >
            Slow air-roasted lotus pops crafted with zero palm oil. Fluffy, snow-white,
            and rich in natural plant protein—direct from the heritage wetlands of North Bihar.
          </p>

          {/* Minimal Action Buttons */}
          <div
            style={{ animationDelay: "400ms" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2 animate-window-card"
          >
            <button
              type="button"
              onClick={scrollToExplore}
              className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-[6px] bg-roasted-terracotta px-7 py-3 text-title-sm font-semibold text-pure-parchment shadow-xs transition-all duration-200 hover:bg-tertiary active:scale-95"
            >
              <span>Explore Makhana Grades</span>
              <Icon name="arrow_downward" className="text-[18px]" />
            </button>

            <a
              href={whatsappLink(
                `Hi ${SITE.name}, I would like to order fresh Mithila Makhana.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-[6px] bg-whatsapp-emerald px-6 py-3 text-title-sm font-semibold text-pure-parchment shadow-xs transition-all duration-200 hover:bg-secondary active:scale-95"
            >
              <Icon name="chat" className="text-[18px]" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Large, Visually Prominent Makhana Hero Window Stage */}
        <div
          style={{ animationDelay: "500ms" }}
          className="mt-8 sm:mt-12 mx-auto max-w-5xl animate-window-reveal"
        >
          <div className="group relative overflow-hidden rounded-[14px] bg-pure-parchment border border-outline-variant shadow-[0_8px_24px_-10px_rgba(31,46,74,0.2)] transition-all duration-500">
            {/* Clean Heritage Caption Strip */}
            <div className="flex items-center justify-between border-b border-outline-variant bg-surface/60 px-4 sm:px-6 py-2.5 text-label-xs text-on-surface-variant">
              <span className="font-semibold uppercase tracking-wider text-[11px] text-primary">
                Mithila Origin • Darbhanga &amp; Madhubani
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 font-semibold text-secondary text-[11px]">
                <Icon name="check_circle" className="text-[13px]" />
                Fresh Harvest Batch Ready
              </span>
            </div>

            <div className="p-2 sm:p-2.5 bg-pure-parchment">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-[10px] bg-surface-container">
                <Image
                  src={IMAGES.products.makhanaPackets}
                  alt="Crunchzilla authentic Mithila Makhana pouches served with a fresh plate and bowl of foxnuts"
                  fill
                  preload
                  sizes="(min-width: 1280px) 1024px, (min-width: 1024px) 90vw, 100vw"
                  className="object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
                />

                {/* Floating Quality Credentials Glass Badges */}
                <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex flex-col gap-2 z-10 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pure-parchment/95 border border-amber-900/15 px-3.5 py-1.5 text-label-sm font-bold text-botanical-forest shadow-xs backdrop-blur-md">
                    <Icon name="verified" className="text-[16px] text-whatsapp-emerald" />
                    Jumbo 6+ HP Hand-Picked
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-pure-parchment/90 border border-amber-900/15 px-3 py-1 text-label-xs font-semibold text-secondary shadow-xs backdrop-blur-md">
                    <Icon name="local_fire_department" className="text-[15px] text-spiced-tangerine" />
                    100% Air Roasted • Zero Palm Oil
                  </span>
                </div>

                <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 z-10 pointer-events-none">
                  <div className="inline-flex items-center gap-2 rounded-2xl bg-pure-parchment/95 border border-amber-900/15 px-4 py-2 text-on-surface shadow-premium-sm backdrop-blur-md">
                    <Icon name="workspace_premium" className="text-[22px] text-warm-amber" />
                    <div className="text-left">
                      <span className="block text-[10px] uppercase font-bold tracking-wider text-on-surface-variant">
                        Purity Guarantee
                      </span>
                      <span className="text-label-sm font-bold text-primary">
                        16g Protein / 100g
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Cue Animation */}
        <div className="mt-8 text-center flex flex-col items-center justify-center gap-1 text-on-surface-variant">
          <button
            type="button"
            onClick={scrollToExplore}
            aria-label="Scroll down to Explore Makhana grades"
            className="group flex flex-col items-center gap-1 transition-opacity hover:opacity-100 opacity-75"
          >
            <span className="text-label-xs font-semibold uppercase tracking-widest text-primary">
              Scroll to Explore Makhana
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-golden-sand/70 border border-amber-900/10 text-primary shadow-xs transition-transform duration-300 group-hover:translate-y-1">
              <Icon name="keyboard_arrow_down" className="text-[20px]" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
}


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
      className="relative w-full overflow-hidden bg-surface pt-10 pb-14 sm:pt-14 sm:pb-18 md:py-22"
    >
      <div aria-hidden="true" className="h-px w-full bg-aurora-line mb-10" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-aurora-mesh opacity-45" />

      {/* Elegant Rain of Makhana Visual Effect */}
      <MakhanaRain />

      <div className="container-page relative z-20">
        {/* Minimal, High-End Centered Introduction */}
        <div className="mx-auto max-w-3xl text-center space-y-4">
          <div
            style={{ animationDelay: "100ms" }}
            className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-label-sm font-semibold text-primary shadow-xs animate-window-card"
          >
            <Icon name="spa" className="text-[17px] text-secondary" />
            <span>Mithila Origin • 100% Hand-Harvested</span>
          </div>

          <h2
            style={{ animationDelay: "200ms" }}
            className="font-display text-display-mobile sm:text-headline-lg md:text-display font-extrabold tracking-tight text-on-surface animate-window-card"
          >
            Artisanal <span className="aurora-text">Mithila Makhana</span>
          </h2>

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
              className="inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1a41cc] via-[#2457f5] to-[#7c5cff] px-7 py-3 text-title-sm font-semibold text-white shadow-glow transition-all duration-300 hover:shadow-glass-hover active:scale-95"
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
              className="glass inline-flex w-full sm:w-auto min-h-[46px] items-center justify-center gap-2 rounded-full px-6 py-3 text-title-sm font-semibold text-on-surface shadow-xs transition-all duration-300 hover:bg-whatsapp-emerald hover:border-whatsapp-emerald hover:text-white active:scale-95"
            >
              <Icon name="chat" className="text-[18px] text-whatsapp-emerald" />
              <span>Order on WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Large, Visually Prominent Makhana Hero Stage */}
        <div
          style={{ animationDelay: "500ms" }}
          className="mt-8 sm:mt-12 mx-auto max-w-5xl animate-window-reveal"
        >
          <div className="group glass relative overflow-hidden rounded-3xl shadow-glass transition-all duration-500 hover:shadow-glass-hover">
            {/* Clean Caption Strip */}
            <div className="flex items-center justify-between border-b border-outline-variant/50 bg-white/55 px-4 sm:px-6 py-2.5 text-label-xs text-on-surface-variant">
              <span className="font-semibold uppercase tracking-wider text-[11px] text-primary">
                Mithila Origin • Darbhanga &amp; Madhubani
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 font-semibold text-secondary text-[11px]">
                <Icon name="check_circle" className="text-[13px]" />
                Fresh Harvest Batch Ready
              </span>
            </div>

            <div className="p-2.5 sm:p-3">
              <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden rounded-2xl bg-surface-container">
                <Image
                  src={IMAGES.hero.makhanaHeroAi}
                  alt="Premium natural Makhana from Crunchzilla"
                  fill
                  priority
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


"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/common/AddToCartButton";
import Icon from "@/components/common/Icon";
import {
  CHRISTMAS_OFFER_INTERVAL_MS,
  CHRISTMAS_OFFER_SLIDES,
} from "@/constants/home";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { cn } from "@/lib/utils";
import { whatsappLink } from "@/lib/whatsapp";
import type { CatalogProduct } from "@/types/catalog";

const SLIDE_IMAGES = {
  christmasTilkut: IMAGES.hero.christmasTilkut,
  makhanaPackets: IMAGES.products.makhanaPackets,
  katarniChura: IMAGES.pantry.sesameSeeds,
} as const;

export interface ResolvedOfferSlide {
  meta: (typeof CHRISTMAS_OFFER_SLIDES)[number];
  product: CatalogProduct;
}

interface ChristmasOfferCarouselProps {
  slides: ResolvedOfferSlide[];
}

export default function ChristmasOfferCarousel({
  slides,
}: ChristmasOfferCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const count = slides.length;

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % count) + count) % count);
    },
    [count]
  );

  const goNext = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const goPrev = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (count <= 1 || isPaused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, CHRISTMAS_OFFER_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [count, isPaused, activeIndex]);

  if (count === 0) return null;

  const current = slides[activeIndex];
  const { meta, product } = current;
  const activeImage = SLIDE_IMAGES[meta.imageKey];
  const whatsappUrl = whatsappLink(meta.whatsappMessage);

  return (
    <div
      className="relative overflow-hidden rounded-[16px] border border-roasted-terracotta/25 bg-pure-parchment shadow-[0_12px_36px_-14px_rgba(178,58,46,0.22)]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Subtle decorative festive corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-roasted-terracotta/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -bottom-24 h-64 w-64 rounded-full bg-botanical-forest/10 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 items-center gap-6 p-4 sm:p-6 md:gap-8 md:p-8 lg:grid-cols-12 lg:gap-10">
        {/* Left: Crossfading Side Image Slider */}
        <div className="lg:col-span-6">
          <div className="group relative overflow-hidden rounded-[12px] border border-outline-variant bg-surface-container shadow-[0_6px_20px_rgba(31,46,74,0.1)]">
            <div className="relative aspect-[3/2] w-full overflow-hidden">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={slide.meta.slug}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute inset-0 transition-all duration-700 ease-out",
                      isActive
                        ? "opacity-100 scale-100 z-[1]"
                        : "opacity-0 scale-[1.03] pointer-events-none z-0"
                    )}
                  >
                    <Image
                      src={SLIDE_IMAGES[slide.meta.imageKey]}
                      alt={slide.meta.imageAlt}
                      fill
                      preload={idx === 0}
                      sizes="(min-width: 1280px) 580px, (min-width: 1024px) 48vw, 100vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                );
              })}

              {/* Subtle warm scrim at bottom for badge contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-20 bg-gradient-to-t from-charcoal-bark/55 via-charcoal-bark/15 to-transparent"
              />

              {/* Top-left festive seal */}
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-[3] inline-flex items-center gap-1.5 rounded-full bg-roasted-terracotta px-3 py-1.5 text-label-sm uppercase tracking-wider text-pure-parchment shadow-sm">
                <Icon name="ac_unit" className="text-[14px]" />
                <span>{meta.badge}</span>
              </div>

              {/* Top-right season tag */}
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-[3] hidden sm:inline-flex items-center gap-1.5 rounded-full border border-pure-parchment/40 bg-botanical-forest/90 px-3 py-1 text-label-sm text-pure-parchment backdrop-blur-xs shadow-sm">
                <Icon name="park" className="text-[14px]" />
                <span>{meta.seasonTag}</span>
              </div>

              {/* Manual Prev / Next arrows */}
              {count > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous featured product"
                    className="absolute left-2.5 top-1/2 z-[4] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-pure-parchment/40 bg-charcoal-bark/45 text-pure-parchment backdrop-blur-xs transition-all hover:bg-charcoal-bark/75 active:scale-95"
                  >
                    <Icon name="chevron_left" className="text-[20px]" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next featured product"
                    className="absolute right-2.5 top-1/2 z-[4] flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-pure-parchment/40 bg-charcoal-bark/45 text-pure-parchment backdrop-blur-xs transition-all hover:bg-charcoal-bark/75 active:scale-95"
                  >
                    <Icon name="chevron_right" className="text-[20px]" />
                  </button>
                </>
              )}

              {/* Bottom image captions */}
              <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 z-[3] flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-pure-parchment/95 px-3 py-1 text-label-sm text-primary shadow-xs backdrop-blur-xs">
                  <Icon
                    name="verified"
                    className="text-[14px] text-botanical-forest"
                  />
                  {meta.imageCaptionTop}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-warm-amber/95 px-3 py-1 text-label-sm text-primary shadow-xs backdrop-blur-xs">
                  <Icon name="eco" className="text-[14px]" />
                  {meta.imageCaptionBottom}
                </span>
              </div>

              {/* 10-second linear countdown bar */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-1 bg-pure-parchment/25"
              >
                <div
                  key={`${activeIndex}-${isPaused ? "paused" : "play"}`}
                  className={cn(
                    "h-full w-full bg-gradient-to-r from-warm-amber via-roasted-terracotta to-botanical-forest",
                    !isPaused && "animate-slide-progress"
                  )}
                  style={isPaused ? { transform: "scaleX(0)" } : undefined}
                />
              </div>
            </div>
          </div>

          {/* Slide switcher tabs below image */}
          <div
            role="tablist"
            aria-label="Featured Christmas banner products"
            className="mt-3 grid grid-cols-3 gap-2"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={slide.meta.slug}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goTo(idx)}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-[8px] border px-2 py-2 text-label-sm transition-all",
                    isActive
                      ? "border-roasted-terracotta bg-roasted-terracotta text-pure-parchment shadow-xs"
                      : "border-outline-variant bg-surface text-primary hover:border-roasted-terracotta/50"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rounded-full",
                      isActive ? "bg-warm-amber" : "bg-outline-variant"
                    )}
                  />
                  <span className="truncate">{slide.meta.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Matching Product Copy, Pack Cards & Actions */}
        <div
          key={meta.slug}
          className="flex flex-col items-start gap-4 lg:col-span-6 animate-fade-in-up"
        >
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-roasted-terracotta/25 bg-tertiary-fixed/70 px-3 py-1">
            <Icon
              name="celebration"
              className="text-[15px] text-roasted-terracotta"
            />
            <span className="text-label-sm uppercase tracking-wider text-roasted-terracotta">
              {meta.eyebrow}
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="font-hand text-[24px] sm:text-[28px] font-bold leading-none text-botanical-forest">
              {meta.greeting}
            </p>
            <h2 className="font-display text-headline-lg-mobile font-bold tracking-tight text-primary sm:text-headline-lg">
              {meta.heading}
            </h2>
          </div>

          <p className="text-body-md text-on-surface-variant leading-relaxed">
            {meta.subtitle}
          </p>

          {/* Perks */}
          <div className="flex flex-wrap gap-2">
            {meta.perks.map(({ icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-1 text-label-sm font-semibold text-primary"
              >
                <Icon
                  name={icon}
                  className="text-[15px] text-botanical-forest"
                />
                {label}
              </span>
            ))}
          </div>

          {/* Current catalog price pack options (no price changes) */}
          <div className="grid w-full grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            {product.variants.map((variant) => (
              <div
                key={variant.id}
                className="flex flex-col justify-between gap-2.5 rounded-[10px] border border-outline-variant bg-surface p-3.5 transition-colors hover:border-roasted-terracotta/60"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-title-sm font-bold text-primary">
                    {variant.label}
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    {variant.mrp && variant.mrp > variant.price && (
                      <span className="font-mono text-label-md text-on-surface-variant line-through">
                        ₹{variant.mrp}
                      </span>
                    )}
                    <span className="font-mono text-title-md font-bold text-roasted-terracotta">
                      ₹{variant.price}
                    </span>
                  </div>
                </div>
                <AddToCartButton
                  item={{
                    slug: product.slug,
                    name: product.name,
                    price: variant.price,
                    variantId: variant.id,
                    variantLabel: variant.label,
                    image: activeImage,
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-roasted-terracotta px-3 py-2 text-label-md text-pure-parchment shadow-xs transition-all duration-200 hover:bg-tertiary active:scale-95"
                >
                  Add {variant.label}
                </AddToCartButton>
              </div>
            ))}
          </div>

          {/* Secondary CTAs */}
          <div className="flex w-full flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-[6px] bg-whatsapp-emerald px-5 py-2.5 text-label-lg text-pure-parchment shadow-xs transition-all duration-200 hover:bg-botanical-forest active:scale-95"
            >
              <Icon name="chat" className="text-[18px]" />
              Order on WhatsApp
            </a>
            <Link
              href={`/shop/${product.slug}`}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-[6px] border border-outline-variant bg-pure-parchment px-5 py-2.5 text-label-lg text-primary transition-colors hover:border-roasted-terracotta hover:text-roasted-terracotta"
            >
              View Product Details
              <Icon name="arrow_forward" className="text-[16px]" />
            </Link>
          </div>

          <p className="text-body-sm text-on-surface-variant">
            Free pan-India shipping above ₹{SITE.freeShippingAbove} •{" "}
            <strong className="text-botanical-forest">
              1-hour express delivery
            </strong>{" "}
            in Bengaluru.
          </p>
        </div>
      </div>
    </div>
  );
}

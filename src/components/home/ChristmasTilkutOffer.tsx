import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/common/AddToCartButton";
import Icon from "@/components/common/Icon";
import { CHRISTMAS_TILKUT_OFFER } from "@/constants/home";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";
import type { CatalogProduct } from "@/types/catalog";

interface ChristmasTilkutOfferProps {
  products: CatalogProduct[];
}

export default function ChristmasTilkutOffer({
  products,
}: ChristmasTilkutOfferProps) {
  const tilkut = products.find((p) => p.slug === "gaya-tilkut");
  if (!tilkut) return null;

  const whatsappUrl = whatsappLink(
    `Merry Christmas ${SITE.name}! I would like to order the Christmas Special Gaya Tilkut (Handmade Gud).`
  );

  return (
    <section
      id="christmas-tilkut-offer"
      aria-label="Merry Christmas Gaya Tilkut Special"
      className="relative w-full overflow-hidden border-b border-outline-variant bg-surface-variant py-8 md:py-12"
    >
      {/* Subtle festive top border ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-botanical-forest via-roasted-terracotta to-warm-amber"
      />

      <div className="container-page">
        <div className="relative overflow-hidden rounded-[16px] border border-roasted-terracotta/25 bg-pure-parchment shadow-[0_12px_36px_-14px_rgba(178,58,46,0.22)]">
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
            {/* Left: Editorial Christmas Tilkut Photography */}
            <div className="lg:col-span-6">
              <div className="group relative overflow-hidden rounded-[12px] border border-outline-variant bg-surface-container shadow-[0_6px_20px_rgba(31,46,74,0.1)]">
                <div className="relative aspect-[3/2] w-full overflow-hidden">
                  <Image
                    src={IMAGES.hero.christmasTilkut}
                    alt={CHRISTMAS_TILKUT_OFFER.imageAlt}
                    fill
                    preload
                    sizes="(min-width: 1280px) 580px, (min-width: 1024px) 48vw, 100vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />

                  {/* Subtle warm scrim at bottom for badge contrast */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-charcoal-bark/55 via-charcoal-bark/15 to-transparent"
                  />

                  {/* Top-left festive seal */}
                  <div className="absolute top-3 left-3 sm:top-4 sm:left-4 inline-flex items-center gap-1.5 rounded-full bg-roasted-terracotta px-3 py-1.5 text-label-sm uppercase tracking-wider text-pure-parchment shadow-sm">
                    <Icon name="ac_unit" className="text-[14px]" />
                    <span>{CHRISTMAS_TILKUT_OFFER.badge}</span>
                  </div>

                  {/* Top-right winter tag */}
                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-pure-parchment/40 bg-botanical-forest/90 px-3 py-1 text-label-sm text-pure-parchment backdrop-blur-xs shadow-sm">
                    <Icon name="park" className="text-[14px]" />
                    <span>{CHRISTMAS_TILKUT_OFFER.seasonTag}</span>
                  </div>

                  {/* Bottom image captions */}
                  <div className="absolute inset-x-3 bottom-3 sm:inset-x-4 sm:bottom-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-pure-parchment/95 px-3 py-1 text-label-sm text-primary shadow-xs backdrop-blur-xs">
                      <Icon name="verified" className="text-[14px] text-botanical-forest" />
                      {CHRISTMAS_TILKUT_OFFER.imageCaptionTop}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-warm-amber/95 px-3 py-1 text-label-sm text-primary shadow-xs backdrop-blur-xs">
                      <Icon name="eco" className="text-[14px]" />
                      {CHRISTMAS_TILKUT_OFFER.imageCaptionBottom}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Festive Copy, Pack Cards & Actions */}
            <div className="flex flex-col items-start gap-4 lg:col-span-6">
              <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-roasted-terracotta/25 bg-tertiary-fixed/70 px-3 py-1">
                <Icon name="celebration" className="text-[15px] text-roasted-terracotta" />
                <span className="text-label-sm uppercase tracking-wider text-roasted-terracotta">
                  {CHRISTMAS_TILKUT_OFFER.eyebrow}
                </span>
              </div>

              <div className="space-y-1.5">
                <p className="font-hand text-[24px] sm:text-[28px] font-bold leading-none text-botanical-forest">
                  Merry Christmas from Crunchzilla
                </p>
                <h2 className="font-display text-headline-lg-mobile font-bold tracking-tight text-primary sm:text-headline-lg">
                  {CHRISTMAS_TILKUT_OFFER.heading}
                </h2>
              </div>

              <p className="text-body-md text-on-surface-variant leading-relaxed">
                {CHRISTMAS_TILKUT_OFFER.subtitle}
              </p>

              {/* Festive perks */}
              <div className="flex flex-wrap gap-2">
                {CHRISTMAS_TILKUT_OFFER.perks.map(({ icon, label }) => (
                  <span
                    key={label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface px-3 py-1 text-label-sm font-semibold text-primary"
                  >
                    <Icon name={icon} className="text-[15px] text-botanical-forest" />
                    {label}
                  </span>
                ))}
              </div>

              {/* Current price pack options (no price changes) */}
              <div className="grid w-full grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                {tilkut.variants.map((variant) => (
                  <div
                    key={variant.id}
                    className="flex flex-col justify-between gap-2.5 rounded-[10px] border border-outline-variant bg-surface p-3.5 transition-colors hover:border-roasted-terracotta/60"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-title-sm font-bold text-primary">
                        {variant.label}
                      </span>
                      <span className="font-mono text-title-md font-bold text-roasted-terracotta">
                        ₹{variant.price}
                      </span>
                    </div>
                    <AddToCartButton
                      item={{
                        slug: tilkut.slug,
                        name: tilkut.name,
                        price: variant.price,
                        variantId: variant.id,
                        variantLabel: variant.label,
                        image: IMAGES.hero.christmasTilkut,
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
                  href={`/shop/${tilkut.slug}`}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-[6px] border border-outline-variant bg-pure-parchment px-5 py-2.5 text-label-lg text-primary transition-colors hover:border-roasted-terracotta hover:text-roasted-terracotta"
                >
                  View Product Details
                  <Icon name="arrow_forward" className="text-[16px]" />
                </Link>
              </div>

              <p className="text-body-sm text-on-surface-variant">
                Free pan-India shipping above ₹{SITE.freeShippingAbove} •{" "}
                <strong className="text-botanical-forest">1-hour express delivery</strong>{" "}
                in Bengaluru.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

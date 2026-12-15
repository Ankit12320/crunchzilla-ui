"use client";

import { useState } from "react";
import Image from "next/image";
import Icon from "@/components/common/Icon";
import { IMAGES } from "@/constants/images";
import { buildProductCardWhatsAppLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useCartStore } from "@/store/cart-store";
import type { BadgeTone, Product } from "@/types/product";

const BADGE_STYLES: Record<BadgeTone, string> = {
  amber: "bg-warm-amber text-pure-parchment",
  forest: "bg-botanical-forest text-pure-parchment",
  tertiary: "bg-tertiary-container text-on-tertiary-container",
};

export default function ProductCard({ product }: { product: Product }) {
  const [variantId, setVariantId] = useState(product.variants[0]?.id);
  const addToCart = useAddToCart();
  const items = useCartStore((s) => s.items);

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  const activePrice = variant?.price ?? product.price;
  const isInCart = items.some((i) => i.slug === product.slug && i.variantId === variant.id);

  const handleAddToCart = () => {
    addToCart({
      slug: product.slug,
      name: product.name,
      price: activePrice,
      variantId: variant.id,
      variantLabel: variant.label,
      image: IMAGES.products[product.image],
    });
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-[10px] bg-pure-parchment border border-outline-variant transition-all duration-300 hover:border-roasted-terracotta hover:shadow-[0_12px_28px_-14px_rgba(31,46,74,0.28)]">
      <div className="relative h-64 overflow-hidden bg-surface-container">
        <Image
          src={IMAGES.products[product.image]}
          alt={product.imageAlt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className={cn(
            "absolute top-3 left-3 -rotate-3 rounded-[3px] px-2.5 py-0.5 text-[11px] font-bold shadow-xs",
            BADGE_STYLES[product.badge.tone]
          )}
        >
          {product.badge.label}
        </span>
        <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-label-xs text-secondary shadow-xs">
          <Icon name="star" filled className="text-[14px] text-warm-amber" />
          <span className="font-bold">{product.rating.toFixed(1)}</span> ({product.reviewCount})
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
        <div>
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <h3 className="font-display text-title-lg font-bold text-primary">{product.name}</h3>
            <span className="font-mono text-[18px] font-bold text-[#111]">
              ₹{activePrice}
            </span>
          </div>
          <p className="mb-2 text-label-sm uppercase tracking-wider text-secondary">
            {product.subtitle}
          </p>
          <p className="text-body-md text-on-surface-variant">{product.description}</p>
        </div>

        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-label-sm text-on-surface-variant">Size:</span>
            <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Size">
              {product.variants.map((v) => {
                const selected = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setVariantId(v.id)}
                    className={cn(
                      "flex min-h-[38px] items-center justify-center rounded-[6px] border px-3 py-1.5 text-xs transition-colors active:scale-95",
                      selected
                        ? "border-primary bg-primary font-semibold text-pure-parchment"
                        : "border-outline-variant bg-pure-parchment text-primary hover:border-roasted-terracotta"
                    )}
                  >
                    {v.label} {v.price ? `(₹${v.price})` : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className={cn(
                "flex h-10 w-full items-center justify-center gap-1.5 rounded-[6px] px-2 sm:px-3 text-label-sm font-bold transition-all active:scale-[0.98] whitespace-nowrap",
                isInCart
                  ? "border-[1.5px] border-secondary bg-secondary text-pure-parchment"
                  : "border-[1.5px] border-primary bg-pure-parchment text-primary hover:bg-primary hover:text-pure-parchment"
              )}
            >
              <Icon name={isInCart ? "check" : "shopping_bag"} className="text-[17px] shrink-0" />
              <span>{isInCart ? "In Cart" : "Add to Cart"}</span>
            </button>
            <a
              href={buildProductCardWhatsAppLink({
                name: product.name,
                variantLabel: variant.label,
                price: activePrice,
              })}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Order ${product.name} on WhatsApp`}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-[6px] bg-roasted-terracotta px-2 sm:px-3 text-label-sm font-bold text-pure-parchment transition-all hover:bg-tertiary active:scale-[0.98] whitespace-nowrap"
            >
              <Icon name="chat" className="text-[18px] shrink-0" />
              <span className="hidden sm:inline">Order on WhatsApp</span>
              <span className="sm:hidden">WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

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
    <article className="group glass flex flex-col overflow-hidden rounded-3xl shadow-glass transition-all duration-500 hover:-translate-y-1.5 hover:shadow-glass-hover">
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
            "absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-xs",
            BADGE_STYLES[product.badge.tone]
          )}
        >
          {product.badge.label}
        </span>
        <span className="glass-strong absolute top-3 right-3 flex items-center gap-1 rounded-full px-2.5 py-0.5 text-label-xs text-on-surface shadow-xs">
          <Icon name="star" filled className="text-[14px] text-warm-amber" />
          <span className="font-bold">{product.rating.toFixed(1)}</span> ({product.reviewCount})
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between space-y-4 p-6">
        <div>
          <div className="mb-1 flex items-baseline justify-between gap-2">
            <h3 className="font-display text-title-lg font-bold text-on-surface">{product.name}</h3>
            <span className="font-mono text-[18px] font-bold text-on-surface">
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
                      "flex min-h-[38px] items-center justify-center rounded-full border px-3 py-1.5 text-xs transition-colors active:scale-95",
                      selected
                        ? "border-transparent bg-gradient-to-r from-[#1a41cc] to-[#7c5cff] font-semibold text-white"
                        : "border-outline-variant bg-white/80 text-on-surface hover:border-primary/40"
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
                "flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-2 sm:px-3 text-label-sm font-bold transition-all active:scale-[0.98] whitespace-nowrap",
                isInCart
                  ? "bg-secondary text-white"
                  : "border border-primary/40 bg-white text-primary hover:bg-primary hover:text-white"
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
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#1a41cc] via-[#2457f5] to-[#7c5cff] px-2 sm:px-3 text-label-sm font-bold text-white shadow-glow transition-all hover:shadow-glass-hover active:scale-[0.98] whitespace-nowrap"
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

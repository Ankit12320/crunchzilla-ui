"use client";

import { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import ProductQuickViewModal from "@/components/shop/ProductQuickViewModal";
import { IMAGES } from "@/constants/images";
import { PRIMARY_BADGE_STYLES, SECONDARY_BADGE_STYLES } from "@/constants/shop";
import { useVariantSelection } from "@/hooks/use-variant-selection";
import { useToastStore } from "@/store/toast-store";
import { useWishlistStore } from "@/store/wishlist-store";
import { cn } from "@/lib/utils";
import type { CatalogProduct } from "@/types/catalog";

const subscribe = () => () => {};

export default function CatalogProductCard({ product }: { product: CatalogProduct }) {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);
  const wishlist = useWishlistStore((s) => s.wishlist);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const showToast = useToastStore((s) => s.show);

  const image = IMAGES.catalog[product.image];
  const wishlisted = isMounted && wishlist.some((i) => i.slug === product.slug);
  const {
    isMultiSelect,
    selectedIds,
    selectedVariants,
    primaryVariant: variant,
    totalPrice,
    isInCart,
    toggleVariant,
    handleAddToCart,
    whatsappHref,
  } = useVariantSelection(product, image);

  const handleToggleWishlist = () => {
    const added = toggleWishlist({
      slug: product.slug,
      name: product.name,
      price: variant.price,
      variantId: variant.id,
      variantLabel: variant.label,
      image,
    });
    showToast(
      added
        ? `Saved ${product.name} to your Wishlist!`
        : `Removed ${product.name} from your Wishlist.`
    );
  };

  return (
    <>
      <article className="group relative flex flex-col overflow-hidden rounded-[10px] bg-pure-parchment border border-outline-variant transition-all duration-300 hover:border-roasted-terracotta hover:shadow-[0_12px_28px_-14px_rgba(31,46,74,0.28)] animate-window-card">
        {/* Clean Heritage Category + Quick View Strip */}
        <div className="flex items-center justify-between border-b border-outline-variant/70 bg-pure-parchment px-3.5 py-1.5 text-[11px] text-on-surface-variant">
          <span className="font-semibold uppercase tracking-wider text-[10px] text-primary">
            {product.category}
          </span>

          <button
            type="button"
            onClick={() => setIsQuickViewOpen(true)}
            className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-semibold hover:bg-surface hover:text-roasted-terracotta transition-colors text-[10px] uppercase tracking-wider text-primary"
          >
            <Icon name="visibility" className="text-[12px]" />
            <span>Quick View</span>
          </button>
        </div>

        {/* Image stage */}
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-container">
          <Link
            href={`/shop/${product.slug}`}
            aria-label={`View ${product.name} details and options`}
            className="block h-full w-full"
          >
            <Image
              src={image}
              alt={product.imageAlt}
              fill
              unoptimized={image.endsWith(".gif")}
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </Link>

          {/* Quick View Floating Hover Button */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-hover:pointer-events-auto">
            <button
              type="button"
              onClick={() => setIsQuickViewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-[6px] bg-pure-parchment/95 border border-outline-variant px-3.5 py-2 text-label-xs font-bold text-primary shadow-md transition-all hover:bg-primary hover:text-pure-parchment active:scale-95"
            >
              <Icon name="visibility" className="text-[16px]" />
              <span>Quick Preview</span>
            </button>
          </div>

          <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5 pointer-events-none">
            <span
              className={cn(
                "inline-flex items-center gap-1 -rotate-3 rounded-[3px] px-2 py-0.5 text-[11px] font-bold shadow-xs",
                PRIMARY_BADGE_STYLES[product.primaryBadge.tone]
              )}
            >
              <Icon name={product.primaryBadge.icon} className="text-[12px]" />
              {product.primaryBadge.label}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-[3px] px-2 py-0.5 font-hand text-[13px] font-bold shadow-xs",
                SECONDARY_BADGE_STYLES[product.secondaryBadge.tone]
              )}
            >
              {product.secondaryBadge.label}
            </span>
          </div>

          <div className="absolute top-2.5 right-2.5 flex flex-col items-center gap-1.5 z-10">
            <button
              type="button"
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              aria-pressed={wishlisted}
              onClick={handleToggleWishlist}
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-xs transition-colors hover:text-roasted-terracotta",
                wishlisted ? "text-roasted-terracotta" : "text-outline"
              )}
            >
              <Icon name="favorite" filled={wishlisted} className="text-[16px]" />
            </button>
            <span
              title="100% Vegetarian"
              className="relative flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] border-secondary bg-white"
              aria-hidden="true"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
            </span>
          </div>

          <div className="absolute right-2.5 bottom-2.5 left-2.5 flex items-center justify-between rounded bg-pure-parchment/95 border border-outline-variant/60 px-2.5 py-1">
            <span className="text-[10.5px] font-bold uppercase text-roasted-terracotta">
              {product.highlight.left}
            </span>
            <span className="text-[10.5px] font-bold text-secondary">{product.highlight.right}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex grow flex-col justify-between gap-3 p-4">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-[4px] bg-cardamom-light border border-[#dce8d2] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary">
                {product.eyebrow}
              </span>
              <div className="flex items-center gap-1 text-warm-amber">
                <Icon name="star" filled className="text-[14px]" />
                <span className="text-label-xs font-bold text-secondary">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-label-xs text-outline">({product.reviewCount})</span>
              </div>
            </div>
            <h2 className="font-display text-title-lg font-bold text-on-surface transition-colors group-hover:text-primary leading-snug">
              <Link href={`/shop/${product.slug}`} className="hover:underline">
                {product.name}
              </Link>
            </h2>
            <p className="mt-1 line-clamp-2 text-body-sm text-on-surface-variant">
              {product.description}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="block text-label-sm uppercase text-on-surface-variant">
                {product.variantLabel}
              </span>
              {isMultiSelect && (
                <span className="text-[11px] font-semibold text-botanical-forest">
                  {selectedVariants.length} selected
                </span>
              )}
            </div>
            <div
              className="flex flex-wrap items-center gap-2"
              role={isMultiSelect ? "group" : "radiogroup"}
              aria-label={product.variantLabel}
            >
              {product.variants.map((v) => {
                const selected = selectedIds.includes(v.id);
                return (
                  <button
                    key={v.id}
                    type="button"
                    {...(isMultiSelect
                      ? { "aria-pressed": selected }
                      : { role: "radio", "aria-checked": selected })}
                    onClick={() => toggleVariant(v.id)}
                    className={cn(
                      "flex min-h-[38px] sm:min-h-[34px] items-center justify-center gap-1 rounded-[6px] border px-3 py-1.5 text-label-sm transition-all active:scale-95 whitespace-nowrap",
                      selected
                        ? "border-primary bg-primary text-pure-parchment font-semibold"
                        : "border-outline-variant bg-pure-parchment text-primary hover:border-roasted-terracotta"
                    )}
                  >
                    {isMultiSelect && selected && (
                      <Icon name="check" className="text-[14px] shrink-0" />
                    )}
                    <span>
                      {v.label} {v.price ? `(₹${v.price})` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action area */}
          <div className="-mx-4 -mb-4 space-y-2.5 border-t border-outline-variant/70 bg-surface/60 p-4">
            <div className="flex items-baseline justify-between">
              <span className="text-label-sm font-medium text-on-surface-variant">
                {isMultiSelect && selectedVariants.length > 1
                  ? `Total (${selectedVariants.length} boxes)`
                  : "Price"}
              </span>
              <div className="flex items-baseline gap-2 font-mono">
                {!isMultiSelect && variant.mrp && (
                  <span className="text-label-sm text-outline line-through">
                    ₹{variant.mrp}
                  </span>
                )}
                <span className="text-[18px] font-bold leading-none text-[#111]">
                  ₹{isMultiSelect ? totalPrice : variant.price}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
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
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Order ${product.name} on WhatsApp`}
                title="Order on WhatsApp"
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-[6px] bg-roasted-terracotta px-2 sm:px-3 text-label-sm font-bold text-pure-parchment transition-all hover:bg-tertiary active:scale-[0.98] whitespace-nowrap"
              >
                <Icon name="chat" className="text-[17px] shrink-0" />
                <span className="hidden sm:inline">Order on WhatsApp</span>
                <span className="sm:hidden">WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </article>

      {/* Modern Desktop Window Quick View Modal */}
      <ProductQuickViewModal
        product={product}
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
      />
    </>
  );
}

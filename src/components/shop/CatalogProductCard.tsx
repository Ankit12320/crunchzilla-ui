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
      <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-pure-parchment border border-amber-900/15 shadow-premium-sm transition-all duration-500 hover:shadow-premium-hover hover:-translate-y-2 animate-window-card">
        {/* Subtle Window Header Strip */}
        <div className="flex items-center justify-between border-b border-surface-container bg-surface-container-low/70 px-3.5 py-1.5 text-[11px] text-on-surface-variant">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-roasted-terracotta/60" />
            <span className="h-2 w-2 rounded-full bg-warm-amber/60" />
            <span className="h-2 w-2 rounded-full bg-botanical-forest/60" />
            <span className="ml-1 font-semibold uppercase tracking-wider text-[10px] text-primary/70">
              {product.category}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsQuickViewOpen(true)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-medium hover:bg-surface-container hover:text-primary transition-colors text-[10px] uppercase tracking-wider text-primary"
          >
            <Icon name="visibility" className="text-[12px]" />
            <span>Quick View</span>
          </button>
        </div>

        {/* Image stage */}
        <div className="relative aspect-[4/3] overflow-hidden bg-surface-container-low">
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
              className="inline-flex items-center gap-1.5 rounded-full bg-pure-parchment/95 border border-amber-900/15 px-4 py-2 text-label-xs font-bold text-primary shadow-premium-md backdrop-blur-md transition-all hover:bg-primary hover:text-pure-parchment active:scale-95"
            >
              <Icon name="visibility" className="text-[16px]" />
              <span>Quick Window Preview</span>
            </button>
          </div>

          <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 pointer-events-none">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-label-sm shadow-sm",
                PRIMARY_BADGE_STYLES[product.primaryBadge.tone]
              )}
            >
              <Icon name={product.primaryBadge.icon} className="text-[13px]" />
              {product.primaryBadge.label}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2.5 py-0.5 text-label-sm",
                SECONDARY_BADGE_STYLES[product.secondaryBadge.tone]
              )}
            >
              {product.secondaryBadge.label}
            </span>
          </div>

          <button
            type="button"
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wishlisted}
            onClick={handleToggleWishlist}
            className={cn(
              "absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-pure-parchment/90 shadow-sm backdrop-blur-sm transition-colors hover:text-primary z-10",
              wishlisted ? "text-roasted-terracotta" : "text-on-surface-variant"
            )}
          >
            <Icon name="favorite" filled={wishlisted} className="text-[18px]" />
          </button>

          <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between rounded-lg bg-surface/90 px-3 py-1.5 backdrop-blur-sm">
            <span className="text-label-sm uppercase text-roasted-terracotta">
              {product.highlight.left}
            </span>
            <span className="text-label-sm font-bold text-secondary">{product.highlight.right}</span>
          </div>
        </div>

        {/* Content */}
        <div className="flex grow flex-col justify-between gap-4 p-5">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <span className="text-label-sm uppercase tracking-wider text-secondary">
                {product.eyebrow}
              </span>
              <div className="flex items-center gap-1 text-warm-amber">
                <Icon name="star" filled className="text-[15px]" />
                <span className="text-label-sm font-bold text-on-surface">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-label-sm text-on-surface-variant">({product.reviewCount})</span>
              </div>
            </div>
            <h2 className="font-display text-headline-sm font-bold text-on-surface transition-colors group-hover:text-primary">
              <Link href={`/shop/${product.slug}`} className="hover:underline">
                {product.name}
              </Link>
            </h2>
            <p className="mt-1.5 line-clamp-2 text-body-sm text-on-surface-variant">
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
                      "flex min-h-[42px] sm:min-h-[38px] items-center justify-center gap-1 rounded-full px-3.5 py-2 text-label-sm transition-all active:scale-95 whitespace-nowrap",
                      selected
                        ? "bg-roasted-terracotta text-pure-parchment shadow-xs font-semibold"
                        : "bg-surface-container text-on-surface-variant hover:bg-surface-variant"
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
          <div className="-mx-5 -mb-5 space-y-3 rounded-b-2xl bg-surface-container-low/80 border-t border-amber-900/5 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-label-sm font-medium text-on-surface-variant">
                {isMultiSelect && selectedVariants.length > 1
                  ? `Total (${selectedVariants.length} boxes)`
                  : "Price"}
              </span>
              <div className="flex items-baseline gap-2">
                {!isMultiSelect && variant.mrp && (
                  <span className="text-label-sm text-on-surface-variant line-through">
                    ₹{variant.mrp}
                  </span>
                )}
                <span className="text-title-lg font-bold leading-none text-primary">
                  ₹{isMultiSelect ? totalPrice : variant.price}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className={cn(
                  "flex h-11 w-full items-center justify-center gap-1.5 rounded-full px-2 sm:px-3 text-label-sm font-bold text-pure-parchment shadow-sm transition-all active:scale-[0.98] whitespace-nowrap",
                  isInCart
                    ? "bg-botanical-forest hover:bg-secondary"
                    : "bg-roasted-terracotta hover:bg-primary shadow-premium-sm"
                )}
              >
                <Icon name={isInCart ? "check" : "shopping_bag"} className="text-[18px] shrink-0" />
                <span>{isInCart ? "In Cart" : "Add to Cart"}</span>
              </button>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Order ${product.name} on WhatsApp`}
                title="Order on WhatsApp"
                className="flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-whatsapp-emerald px-2 sm:px-3 text-label-sm font-bold text-pure-parchment shadow-sm transition-all hover:bg-secondary active:scale-[0.98] whitespace-nowrap"
              >
                <Icon name="chat" className="text-[18px] shrink-0" />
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

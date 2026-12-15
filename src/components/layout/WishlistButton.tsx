"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useWishlistStore } from "@/store/wishlist-store";
import { cn } from "@/lib/utils";

const subscribe = () => () => {};

export default function WishlistButton() {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"wishlist" | "recent">("wishlist");
  const containerRef = useRef<HTMLDivElement>(null);

  const wishlist = useWishlistStore((s) => s.wishlist);
  const recentlyViewed = useWishlistStore((s) => s.recentlyViewed);
  const removeFromWishlist = useWishlistStore((s) => s.removeFromWishlist);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);
  const addToCart = useAddToCart();

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const wishlistCount = isMounted ? wishlist.length : 0;
  const recentCount = isMounted ? recentlyViewed.length : 0;
  const badgeCount = wishlistCount > 0 ? wishlistCount : recentCount;
  const activeItems = activeTab === "wishlist" ? wishlist : recentlyViewed;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((prev) => {
            const next = !prev;
            if (next && wishlistCount === 0 && recentCount > 0) {
              setActiveTab("recent");
            }
            return next;
          });
        }}
        aria-label={`Wishlist and recently viewed items, ${wishlistCount} saved`}
        aria-expanded={isOpen}
        title="Wishlist & Recently Viewed"
        className={cn(
          "relative flex h-9 w-9 sm:h-[38px] sm:w-[38px] items-center justify-center rounded-[11px] border border-outline-variant bg-surface text-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-pure-parchment hover:border-roasted-terracotta hover:text-roasted-terracotta hover:shadow-sm active:scale-95",
          isOpen && "bg-pure-parchment border-roasted-terracotta text-roasted-terracotta"
        )}
      >
        <Icon
          name="favorite"
          filled={wishlistCount > 0}
          className={cn("text-[19px]", wishlistCount > 0 && "text-roasted-terracotta")}
        />
        {badgeCount > 0 && (
          <span
            key={badgeCount}
            className={cn(
              "absolute -top-1.5 -right-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] leading-none font-bold text-pure-parchment animate-in zoom-in-125",
              wishlistCount > 0 ? "bg-roasted-terracotta" : "bg-botanical-forest"
            )}
          >
            {badgeCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Wishlist and Recently Viewed"
          className="fixed inset-x-4 top-20 z-50 rounded-2xl bg-pure-parchment p-4 shadow-2xl border border-amber-900/15 text-on-surface sm:absolute sm:inset-x-auto sm:right-0 sm:top-13 sm:w-96"
        >
          {/* Header & Tabs */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-surface-container">
            <div className="flex items-center gap-1.5 rounded-full bg-surface-container p-1">
              <button
                type="button"
                onClick={() => setActiveTab("wishlist")}
                className={cn(
                  "rounded-full px-3 py-1 text-label-xs font-bold transition-colors",
                  activeTab === "wishlist"
                    ? "bg-roasted-terracotta text-pure-parchment shadow-xs"
                    : "text-on-surface-variant hover:text-primary"
                )}
              >
                Wishlist ({wishlistCount})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("recent")}
                className={cn(
                  "rounded-full px-3 py-1 text-label-xs font-bold transition-colors",
                  activeTab === "recent"
                    ? "bg-primary text-pure-parchment shadow-xs"
                    : "text-on-surface-variant hover:text-primary"
                )}
              >
                Recently Viewed ({recentCount})
              </button>
            </div>

            {activeTab === "wishlist" && wishlistCount > 0 && (
              <button
                type="button"
                onClick={clearWishlist}
                className="text-label-xs font-semibold text-on-surface-variant hover:text-error transition-colors"
              >
                Clear
              </button>
            )}
          </div>

          {/* Items List */}
          <div className="mt-3 max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {activeItems.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <Icon
                  name={activeTab === "wishlist" ? "favorite_border" : "history"}
                  className="text-[32px] text-on-surface-variant/60 mx-auto"
                />
                <p className="text-body-sm font-medium text-on-surface-variant">
                  {activeTab === "wishlist"
                    ? "No saved products yet. Tap the heart icon on any product!"
                    : "No recently viewed products yet. Browse our shop to see items here."}
                </p>
              </div>
            ) : (
              activeItems.map((item) => (
                <div
                  key={`${activeTab}-${item.slug}`}
                  className="flex items-center gap-3 rounded-xl bg-surface-container-low/70 p-2.5 border border-amber-900/5"
                >
                  <Link
                    href={`/shop/${item.slug}`}
                    onClick={() => setIsOpen(false)}
                    className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-surface-container"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      unoptimized={item.image.endsWith(".gif")}
                      sizes="56px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="block truncate text-label-sm font-bold text-on-surface hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    <p className="text-label-xs text-on-surface-variant truncate">
                      {item.variantLabel} • <span className="font-bold text-primary">₹{item.price}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart({
                          slug: item.slug,
                          name: item.name,
                          price: item.price,
                          variantId: item.variantId,
                          variantLabel: item.variantLabel,
                          image: item.image,
                        });
                        setIsOpen(false);
                      }}
                      title="Add to Cart"
                      aria-label={`Add ${item.name} to cart`}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-roasted-terracotta text-pure-parchment hover:bg-primary transition-colors"
                    >
                      <Icon name="add_shopping_cart" className="text-[16px]" />
                    </button>

                    {activeTab === "wishlist" && (
                      <button
                        type="button"
                        onClick={() => removeFromWishlist(item.slug)}
                        title="Remove from Wishlist"
                        aria-label={`Remove ${item.name} from wishlist`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-error transition-colors"
                      >
                        <Icon name="close" className="text-[16px]" />
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer CTA */}
          <div className="mt-3 pt-3 border-t border-surface-container flex items-center justify-between gap-2">
            <span className="text-label-xs text-on-surface-variant">
              Saved across your visits
            </span>
            <Link
              href="/shop"
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 text-label-xs font-bold text-primary hover:underline"
            >
              <span>Shop All</span>
              <Icon name="arrow_forward" className="text-[14px]" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

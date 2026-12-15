"use client";

import { useSyncExternalStore } from "react";
import Icon from "@/components/common/Icon";
import { selectCartCount, useCartStore } from "@/store/cart-store";

const subscribe = () => () => {};

export default function CartButton() {
  const isMounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  const count = useCartStore(selectCartCount);
  const openCart = useCartStore((s) => s.openCart);

  const displayCount = isMounted ? count : 0;

  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={`Shopping cart, ${displayCount} items`}
      className="relative flex h-9 w-9 sm:h-[38px] sm:w-[38px] items-center justify-center rounded-[11px] border border-outline-variant bg-surface text-primary transition-all duration-200 hover:-translate-y-0.5 hover:bg-pure-parchment hover:border-roasted-terracotta hover:text-roasted-terracotta hover:shadow-sm active:scale-95"
    >
      <Icon name="shopping_bag" className="text-[19px]" />
      {displayCount > 0 && (
        <span
          key={displayCount}
          className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-roasted-terracotta text-[10px] leading-none font-bold text-pure-parchment animate-in zoom-in-125"
        >
          {displayCount}
        </span>
      )}
    </button>
  );
}

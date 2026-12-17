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
      className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-outline-variant/70 bg-white/75 text-on-surface transition-all duration-200 hover:border-primary/40 hover:bg-white hover:text-primary active:scale-95"
    >
      <Icon name="shopping_bag" className="text-[19px]" />
      {displayCount > 0 && (
        <span
          key={displayCount}
          className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-r from-[#2457f5] to-[#7c5cff] text-[10px] leading-none font-bold text-white shadow-xs animate-in zoom-in-125"
        >
          {displayCount}
        </span>
      )}
    </button>
  );
}

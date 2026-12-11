"use client";

import { useState, useCallback, useMemo } from "react";
import { useCartStore } from "@/store/cart-store";
import { useToastStore } from "@/store/toast-store";
import { buildCartOrderWhatsAppLink } from "@/lib/whatsapp";
import type { CatalogProduct, CatalogVariant } from "@/types/catalog";

/**
 * Manages single- or multi-variant selection, cart additions, and WhatsApp order links
 * for catalog products (e.g. multi-flavour selection on Flavoured Makhana).
 */
export function useVariantSelection(
  product: CatalogProduct | null,
  imageSrc: string
) {
  const defaultId = product?.variants[0]?.id ?? "";
  const [selectionState, setSelectionState] = useState<{
    slug: string;
    ids: string[];
  }>({
    slug: product?.slug ?? "",
    ids: defaultId ? [defaultId] : [],
  });

  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const showToast = useToastStore((s) => s.show);

  const isMultiSelect = Boolean(product?.multiSelectVariants);

  // Reset to the product's first variant automatically if the active product changes
  const selectedIds = useMemo(() => {
    if (!product) return [];
    if (selectionState.slug !== product.slug || selectionState.ids.length === 0) {
      return product.variants[0]?.id ? [product.variants[0].id] : [];
    }
    const validIds = selectionState.ids.filter((id) =>
      product.variants.some((v) => v.id === id)
    );
    return validIds.length > 0
      ? validIds
      : product.variants[0]?.id
        ? [product.variants[0].id]
        : [];
  }, [product, selectionState]);

  const toggleVariant = useCallback(
    (variantId: string) => {
      if (!product) return;
      setSelectionState((prev) => {
        const currentIds =
          prev.slug === product.slug && prev.ids.length > 0
            ? prev.ids
            : product.variants[0]?.id
              ? [product.variants[0].id]
              : [];

        if (!product.multiSelectVariants) {
          return { slug: product.slug, ids: [variantId] };
        }

        const exists = currentIds.includes(variantId);
        if (exists) {
          // Always keep at least 1 flavour selected so price/WhatsApp/cart stay valid
          if (currentIds.length <= 1) {
            return { slug: product.slug, ids: currentIds };
          }
          return {
            slug: product.slug,
            ids: currentIds.filter((id) => id !== variantId),
          };
        }

        return {
          slug: product.slug,
          ids: [...currentIds, variantId],
        };
      });
    },
    [product]
  );

  const selectedVariants: CatalogVariant[] = useMemo(() => {
    if (!product) return [];
    const matched = product.variants.filter((v) => selectedIds.includes(v.id));
    return matched.length > 0 ? matched : product.variants.slice(0, 1);
  }, [product, selectedIds]);

  const primaryVariant = selectedVariants[0];

  const totalPrice = useMemo(
    () => selectedVariants.reduce((sum, v) => sum + v.price, 0),
    [selectedVariants]
  );

  const isInCart = useMemo(() => {
    if (!product || selectedVariants.length === 0) return false;
    return selectedVariants.every((v) =>
      items.some((i) => i.slug === product.slug && i.variantId === v.id)
    );
  }, [product, selectedVariants, items]);

  const handleAddToCart = useCallback(() => {
    if (!product || selectedVariants.length === 0) return;

    let addedCount = 0;
    for (const v of selectedVariants) {
      const isNew = addItem({
        slug: product.slug,
        name: product.name,
        price: v.price,
        variantId: v.id,
        variantLabel: v.label,
        image: imageSrc,
      });
      if (isNew) addedCount += 1;
    }

    if (selectedVariants.length === 1) {
      const only = selectedVariants[0];
      showToast(
        addedCount > 0
          ? `Added ${product.name} (${only.label}) to your cart!`
          : `${product.name} (${only.label}) is already in your cart!`
      );
      return;
    }

    showToast(
      addedCount > 0
        ? `Added ${addedCount} ${addedCount === 1 ? "flavour" : "flavours"} of ${product.name} to your cart!`
        : `All ${selectedVariants.length} selected flavours are already in your cart!`
    );
  }, [product, selectedVariants, imageSrc, addItem, showToast]);

  const whatsappHref = useMemo(() => {
    if (!product || selectedVariants.length === 0) {
      return buildCartOrderWhatsAppLink([]);
    }
    return buildCartOrderWhatsAppLink(
      selectedVariants.map((v) => ({
        name: product.name,
        variantLabel: v.label,
        price: v.price,
        quantity: 1,
      })),
      totalPrice
    );
  }, [product, selectedVariants, totalPrice]);

  return {
    isMultiSelect,
    selectedIds,
    selectedVariants,
    primaryVariant,
    totalPrice,
    isInCart,
    toggleVariant,
    handleAddToCart,
    whatsappHref,
  };
}

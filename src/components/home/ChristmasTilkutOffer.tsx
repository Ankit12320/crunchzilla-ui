import ChristmasOfferCarousel, {
  type ResolvedOfferSlide,
} from "@/components/home/ChristmasOfferCarousel";
import { CHRISTMAS_OFFER_SLIDES } from "@/constants/home";
import type { CatalogProduct } from "@/types/catalog";

interface ChristmasTilkutOfferProps {
  products: CatalogProduct[];
}

export default function ChristmasTilkutOffer({
  products,
}: ChristmasTilkutOfferProps) {
  const slides: ResolvedOfferSlide[] = CHRISTMAS_OFFER_SLIDES.flatMap((meta) => {
    const product = products.find((p) => p.slug === meta.slug);
    return product ? [{ meta, product }] : [];
  });

  if (slides.length === 0) return null;

  return (
    <section
      id="christmas-tilkut-offer"
      aria-label="Merry Christmas Specials: Gaya Tilkut, Mithila Makhana & Katarni Chura"
      className="relative w-full overflow-hidden border-b border-outline-variant bg-surface-variant py-8 md:py-12"
    >
      {/* Subtle festive top border ribbon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-botanical-forest via-roasted-terracotta to-warm-amber"
      />

      <div className="container-page">
        <ChristmasOfferCarousel slides={slides} />
      </div>
    </section>
  );
}

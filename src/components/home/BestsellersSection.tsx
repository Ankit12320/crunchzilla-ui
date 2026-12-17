import PantryBanner from "@/components/home/PantryBanner";
import CatalogProductCard from "@/components/shop/CatalogProductCard";
import WindowReveal from "@/components/common/WindowReveal";
import type { CatalogProduct } from "@/types/catalog";

export default function BestsellersSection({ products }: { products: CatalogProduct[] }) {
  return (
    <section id="bestsellers" className="relative w-full scroll-mt-header bg-surface py-16 md:py-22">
      <div aria-hidden="true" className="h-px w-full bg-aurora-line mb-12" />
      <div className="container-page">
        <WindowReveal type="section">
          <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="glass mb-3 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-label-xs font-semibold uppercase tracking-[0.12em] text-primary shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2457f5] to-[#22d3ee]" aria-hidden="true" />
                Traditional Bihar Food Products Online
              </span>
              <h2 className="font-display text-headline-lg-mobile font-extrabold text-on-surface md:text-headline-lg">
                Authentic Bihar Staples & Snacks.{" "}
                <span className="aurora-text">Rooted in Heritage.</span>
              </h2>
              <p className="mt-2 max-w-2xl text-body-md text-on-surface-variant">
                Shop slow-roasted Gaya Tilkut, organic Mithila Makhana, wood-fired Chana Sattu, and fragrant Katarni Chura — pure, chemical-free delicacies from Bihar shipped to Bangalore, Patna, and nationwide.
              </p>
            </div>
            <span className="glass self-start rounded-full px-4 py-1.5 text-label-sm font-semibold text-primary shadow-xs md:self-auto whitespace-nowrap">
              Fresh Batches Ready to Ship
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <CatalogProductCard key={product.slug} product={product} />
            ))}
          </div>

          <PantryBanner />
        </WindowReveal>
      </div>
    </section>
  );
}

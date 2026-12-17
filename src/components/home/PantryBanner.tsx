import Image from "next/image";
import Icon from "@/components/common/Icon";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";

export default function PantryBanner() {
  return (
    <div className="mt-12 grid grid-cols-1 items-center gap-8 rounded-3xl glass p-6 shadow-glass md:p-8 lg:grid-cols-12">
      <div className="relative h-64 overflow-hidden rounded-2xl border border-outline-variant/60 lg:col-span-5 lg:h-full lg:min-h-72">
        <Image
          src={IMAGES.pantry.sesameSeeds}
          alt="Spoonful of golden wholesome sesame seeds used for Crunchzilla authentic pantry"
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover transition-transform duration-500 hover:scale-105"
        />
      </div>
      <div className="space-y-4 lg:col-span-7">
        <span className="inline-block rounded-full bg-gradient-to-r from-[#eef4ff] to-[#ede9fe] border border-outline-variant/70 px-3.5 py-1 text-label-xs font-semibold uppercase tracking-wider text-primary">
          Heritage Pantry Collection
        </span>
        <h3 className="font-display text-headline-md font-bold text-on-surface">
          Katarni Chura, Basmati Poha
        </h3>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          Expand your kitchen with Eastern India’s most aromatic, artisanal pantry essentials.
          Aromatic Katarni flattened rice straight from Bhagalpur, thin crispy Basmati Poha, and
          chemical-free clarified sugarcane jaggery cubes.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={whatsappLink(
              `Hi ${SITE.name}, I am interested in Katarni Chura and Organic Jaggery.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-[#1a41cc] via-[#2457f5] to-[#7c5cff] px-6 py-3 text-title-sm font-semibold text-white shadow-glow transition-all duration-300 hover:shadow-glass-hover active:scale-95"
          >
            <Icon name="inventory_2" className="text-[18px]" />
            Inquire Pantry Staples
          </a>
          <span className="text-body-sm font-medium text-on-surface-variant">
            Vacuum sealed freshness guaranteed.
          </span>
        </div>
      </div>
    </div>
  );
}

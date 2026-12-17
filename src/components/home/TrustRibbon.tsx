import Icon from "@/components/common/Icon";
import { TRUST_ITEMS } from "@/constants/home";
import { SITE } from "@/constants/site";

export default function TrustRibbon() {
  return (
    <section
      aria-label="Storefront guarantees"
      className="w-full bg-pure-parchment border-y border-outline-variant px-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))]"
    >
      <div className="container-page grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-outline-variant">
        <div className="flex items-center gap-3 py-3.5 px-2 sm:px-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface border border-outline-variant text-roasted-terracotta">
            <Icon name="verified" className="text-[18px]" />
          </span>
          <div className="min-w-0">
            <strong className="block text-[12.5px] font-bold text-on-surface leading-tight">
              FSSAI Certified
            </strong>
            <span className="block text-[11px] text-on-surface-variant truncate">
              Lic No. {SITE.fssaiLicense}
            </span>
          </div>
        </div>

        {TRUST_ITEMS.map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-3 py-3.5 px-2 sm:px-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface border border-outline-variant text-roasted-terracotta">
              <Icon name={icon} className="text-[18px]" />
            </span>
            <span className="text-[12.5px] font-bold text-on-surface leading-tight">
              {label}
            </span>
          </div>
        ))}

        <div className="col-span-2 sm:col-span-1 flex items-center gap-3 py-3.5 px-2 sm:px-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface border border-outline-variant text-warm-amber">
            <Icon name="star" filled className="text-[18px]" />
          </span>
          <div className="min-w-0">
            <strong className="block text-[12.5px] font-bold text-on-surface leading-tight">
              {SITE.rating} Customer Rating
            </strong>
            <span className="block text-[11px] text-on-surface-variant truncate">
              {SITE.happyHouseholds} happy households
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

import Icon from "@/components/common/Icon";
import { TRUST_ITEMS } from "@/constants/home";
import { SITE } from "@/constants/site";

export default function TrustRibbon() {
  return (
    <section
      aria-label="Storefront guarantees"
      className="relative z-10 w-full mt-2 px-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))]"
    >
      <div className="container-page rounded-2xl glass shadow-glass grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-outline-variant/50 overflow-hidden">
        <div className="flex items-center gap-3 py-3 px-3 sm:px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#2457f5] to-[#7c5cff] text-white shadow-xs">
            <Icon name="verified" className="text-[17px]" />
          </span>
          <div className="min-w-0">
            <strong className="block text-[12px] font-bold text-on-surface leading-tight">
              FSSAI Certified
            </strong>
            <span className="block text-[11px] text-outline truncate">
              Lic No. {SITE.fssaiLicense}
            </span>
          </div>
        </div>

        {TRUST_ITEMS.map(({ icon, label }) => (
          <div key={label} className="flex items-center gap-3 py-3 px-3 sm:px-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#eef4ff] to-[#ede9fe] border border-outline-variant/70 text-primary">
              <Icon name={icon} className="text-[17px]" />
            </span>
            <span className="text-[12px] font-semibold text-on-surface leading-tight">
              {label}
            </span>
          </div>
        ))}

        <div className="col-span-2 sm:col-span-1 flex items-center gap-3 py-3 px-3 sm:px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c5cff] to-[#22d3ee] text-white shadow-xs">
            <Icon name="star" filled className="text-[17px]" />
          </span>
          <div className="min-w-0">
            <strong className="block text-[12px] font-bold text-on-surface leading-tight">
              {SITE.rating} Customer Rating
            </strong>
            <span className="block text-[11px] text-outline truncate">
              {SITE.happyHouseholds} happy households
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

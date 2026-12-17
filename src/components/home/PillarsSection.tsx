import Icon from "@/components/common/Icon";
import SectionHeading from "@/components/common/SectionHeading";
import { BRAND_PILLARS } from "@/constants/home";
import { SITE } from "@/constants/site";

export default function PillarsSection() {
  return (
    <section className="relative w-full overflow-hidden bg-surface py-16 sm:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-aurora-mesh opacity-40" />
      <div className="container-page relative">
        <SectionHeading
          eyebrow="Our Quality Commitment"
          title={`Why Choose ${SITE.name}`}
          description="Pure farm roots, honest kitchen craft, and no shortcuts."
        />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {BRAND_PILLARS.map(({ icon, title, description }) => (
            <div
              key={title}
              className="group relative flex flex-col overflow-hidden rounded-3xl glass p-7 shadow-glass transition-all duration-500 hover:-translate-y-1.5 hover:shadow-glass-hover"
            >
              <span className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2457f5] via-[#7c5cff] to-[#22d3ee] text-white shadow-glow ring-1 ring-white/40 transition-transform duration-300 group-hover:scale-110">
                <Icon name={icon} className="text-[24px]" />
              </span>
              <h3 className="font-display text-title-lg font-bold leading-snug text-on-surface mb-2">
                {title}
              </h3>
              <p className="text-body-sm text-on-surface-variant leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

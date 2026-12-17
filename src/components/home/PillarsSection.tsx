import Icon from "@/components/common/Icon";
import SectionHeading from "@/components/common/SectionHeading";
import { BRAND_PILLARS } from "@/constants/home";
import { SITE } from "@/constants/site";

export default function PillarsSection() {
  return (
    <section className="w-full bg-surface border-y border-outline-variant py-14 sm:py-16">
      <div className="container-page">
        <SectionHeading
          eyebrow="Our Quality Commitment"
          title={`Why Choose ${SITE.name}`}
          description="Pure farm roots, honest kitchen craft, and no shortcuts."
        />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {BRAND_PILLARS.map(({ icon, title, description }) => (
            <div
              key={title}
              className="group relative flex flex-col overflow-hidden rounded-[14px] bg-pure-parchment border border-outline-variant px-5 pt-6 pb-5 shadow-[0_1px_2px_rgba(31,46,74,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-roasted-terracotta hover:shadow-[0_16px_30px_-18px_rgba(31,46,74,0.4)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-warm-amber"
            >
              <div className="mb-3 flex items-center gap-3.5">
                <span className="inline-flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-surface border border-outline-variant text-roasted-terracotta transition-colors duration-200 group-hover:border-transparent group-hover:bg-roasted-terracotta group-hover:text-pure-parchment">
                  <Icon name={icon} className="text-[24px]" />
                </span>
                <h3 className="font-display text-[21px] font-bold leading-snug text-primary">
                  {title}
                </h3>
              </div>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import { FacebookIcon, InstagramIcon } from "@/components/common/SocialIcons";
import { IMAGES } from "@/constants/images";
import { FOOTER_CATEGORIES, LEGAL_LINKS, NAV_LINKS, SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";

const headingClass = "mb-4 text-title-sm font-semibold uppercase tracking-widest text-pure-parchment";
const linkClass = "transition-colors hover:text-warm-amber";

export default function Footer() {
  const careItems = [
    {
      icon: "call",
      iconClass: "text-warm-amber",
      label: `Support: ${SITE.phoneDisplay}`,
      href: `tel:+${SITE.whatsappNumber}`,
    },
    {
      icon: "chat",
      iconClass: "text-whatsapp-emerald",
      label: `WhatsApp: ${SITE.phoneDisplay}`,
      href: whatsappLink(),
      external: true,
    },
    { icon: "mail", iconClass: "text-warm-amber", label: SITE.email, href: `mailto:${SITE.email}` },
    { icon: "schedule", iconClass: "text-warm-amber", label: `Open ${SITE.supportHours}, all days` },
    {
      icon: "groups",
      iconClass: "text-whatsapp-emerald",
      label: "Community & Stories (WhatsApp)",
      href: SITE.whatsappCommunityUrl,
      external: true,
    },
  ];

  return (
    <footer className="w-full bg-primary pt-12 pb-[max(2.5rem,calc(2rem+env(safe-area-inset-bottom,0px)))] text-[#aeb6c7] border-t border-[#33456a]">
      <div className="container-page grid grid-cols-1 gap-10 pb-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link
            href="/"
            className="group inline-flex items-center gap-3.5 transition-opacity hover:opacity-95"
            aria-label="Crunchzilla Homepage"
          >
            <div className="relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-full border border-white/20 bg-pure-parchment transition-transform duration-200 group-hover:scale-105">
              <Image
                src={IMAGES.brand.logo}
                alt="Crunchzilla – Authentic & Healthy Products from Bihar"
                width={56}
                height={56}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="font-display text-headline-md font-bold tracking-tight text-pure-parchment transition-colors group-hover:text-warm-amber">
                {SITE.brandName}
              </p>
              <p className="font-hand text-[16px] font-semibold tracking-normal text-warm-amber">
                {SITE.tagline}
              </p>
            </div>
          </Link>
          <p className="text-body-sm text-[#c7cedc]">{SITE.footerBlurb}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-label-xs font-medium text-pure-parchment whitespace-nowrap">
              <Icon name="verified" className="text-[14px] text-warm-amber" />
              FSSAI Lic: {SITE.fssaiLicense}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-label-xs text-[#c7cedc] whitespace-nowrap">
              <Icon name="local_shipping" className="text-[14px] text-warm-amber" />
              Express to Bangalore &amp; Pan-India
            </span>
          </div>
          <div className="flex items-center gap-2 text-label-sm text-[#c7cedc]">
            <Icon name="favorite" className="text-[18px] text-roasted-terracotta" />
            Made with Pride in Bihar, India
          </div>
          <div className="pt-1">
            <a
              href={SITE.whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join Crunchzilla Community & Stories on WhatsApp"
              className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-label-sm font-semibold text-pure-parchment transition-all duration-200 hover:bg-whatsapp-emerald hover:border-whatsapp-emerald hover:text-pure-parchment"
            >
              <Icon name="groups" className="text-[18px] text-whatsapp-emerald" />
              Community &amp; Stories
            </a>
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <span className="text-label-sm font-semibold uppercase tracking-wider text-[#aeb6c7]">
              Follow Us:
            </span>
            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white/10 text-pure-parchment transition-all duration-200 hover:bg-roasted-terracotta hover:scale-110 active:scale-95"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white/10 text-pure-parchment transition-all duration-200 hover:bg-roasted-terracotta hover:scale-110 active:scale-95"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className={headingClass}>Quick Navigation</h3>
          <ul className="space-y-2.5 text-body-sm text-[#aeb6c7]">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={headingClass}>Product Categories</h3>
          <ul className="space-y-2.5 text-body-sm text-[#aeb6c7]">
            {FOOTER_CATEGORIES.map((label) => (
              <li key={label}>
                <Link href="/shop" className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={headingClass}>Customer Care</h3>
          <ul className="space-y-2 text-body-sm text-[#aeb6c7]">
            {careItems.map(({ icon, iconClass, label, href, external }) => (
              <li key={icon} className="flex items-start gap-2.5">
                <Icon name={icon} className={`mt-0.5 text-[18px] ${iconClass}`} />
                {href ? (
                  <a
                    href={href}
                    className={linkClass}
                    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {label}
                  </a>
                ) : (
                  <span>{label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-page flex flex-col items-center justify-between gap-4 border-t border-[#33456a] pt-5 text-label-sm text-[#aeb6c7] md:flex-row">
        <p>
          © {new Date().getFullYear()} {SITE.legalName}. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={SITE.whatsappCommunityUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-label-sm font-semibold text-pure-parchment transition-colors hover:text-warm-amber"
          >
            <Icon name="groups" className="text-[18px] text-whatsapp-emerald" />
            Community &amp; Stories
          </a>
          <span className="hidden text-white/25 sm:inline">•</span>
          <div className="flex items-center gap-2">
            <span className="text-label-xs font-semibold uppercase tracking-wider text-[#aeb6c7]">
              Connect:
            </span>
            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-pure-parchment transition-all duration-200 hover:bg-roasted-terracotta hover:scale-110 active:scale-95"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-pure-parchment transition-all duration-200 hover:bg-roasted-terracotta hover:scale-110 active:scale-95"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4">
          {LEGAL_LINKS.map(({ label, href }) => (
            <Link key={label} href={href} className={linkClass}>
              {label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}

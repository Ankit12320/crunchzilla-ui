import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import { FacebookIcon, InstagramIcon } from "@/components/common/SocialIcons";
import { IMAGES } from "@/constants/images";
import { FOOTER_CATEGORIES, LEGAL_LINKS, NAV_LINKS, SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";

const headingClass = "mb-4 font-display text-title-sm font-semibold text-on-surface";
const linkClass = "transition-colors duration-200 hover:text-primary";

export default function Footer() {
  const careItems = [
    {
      icon: "call",
      iconClass: "text-primary",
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
    { icon: "mail", iconClass: "text-primary", label: SITE.email, href: `mailto:${SITE.email}` },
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
    <footer className="relative w-full overflow-hidden bg-surface pt-0 pb-[max(2.5rem,calc(2rem+env(safe-area-inset-bottom,0px)))] text-outline">
      <div aria-hidden="true" className="h-px w-full bg-aurora-line" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-warm-amber/10 blur-3xl" />

      <div className="container-page relative grid grid-cols-1 gap-10 pt-14 pb-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link
            href="/"
            className="group inline-flex items-center gap-3 transition-opacity hover:opacity-95"
            aria-label="Crunchzilla Homepage"
          >
            <div className="relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 overflow-hidden rounded-full ring-1 ring-outline-variant bg-white shadow-xs transition-transform duration-300 group-hover:scale-105">
              <Image
                src={IMAGES.brand.logo}
                alt="Crunchzilla – Authentic & Healthy Products from Bihar"
                width={48}
                height={48}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <p className="font-display text-headline-sm font-bold tracking-tight text-on-surface transition-colors group-hover:text-primary">
                {SITE.brandName}
              </p>
              <p className="text-label-xs font-semibold uppercase tracking-wider aurora-text">
                {SITE.tagline}
              </p>
            </div>
          </Link>
          <p className="text-body-sm text-outline leading-relaxed">{SITE.footerBlurb}</p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-xs font-medium text-on-surface shadow-xs whitespace-nowrap">
              <Icon name="verified" className="text-[14px] text-primary" />
              FSSAI Lic: {SITE.fssaiLicense}
            </span>
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-label-xs text-outline shadow-xs whitespace-nowrap">
              <Icon name="local_shipping" className="text-[14px] text-warm-amber" />
              Express to Bangalore &amp; Pan-India
            </span>
          </div>
          <div className="flex items-center gap-2 text-label-sm text-outline">
            <Icon name="favorite" className="text-[18px] text-primary" />
            Made with Pride in Bihar, India
          </div>
          <div className="pt-1">
            <a
              href={SITE.whatsappCommunityUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join Crunchzilla Community & Stories on WhatsApp"
              className="glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-label-sm font-semibold text-on-surface shadow-xs transition-all duration-200 hover:bg-whatsapp-emerald hover:border-whatsapp-emerald hover:text-white"
            >
              <Icon name="groups" className="text-[18px] text-whatsapp-emerald" />
              Community &amp; Stories
            </a>
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <span className="text-label-sm font-semibold uppercase tracking-wider text-outline">
              Follow Us:
            </span>
            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="glass flex h-9 w-9 items-center justify-center rounded-full text-on-surface shadow-xs transition-all duration-200 hover:bg-primary hover:text-white hover:scale-110 active:scale-95"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="glass flex h-9 w-9 items-center justify-center rounded-full text-on-surface shadow-xs transition-all duration-200 hover:bg-gradient-to-tr hover:from-[#2457f5] hover:via-[#7c5cff] hover:to-[#22d3ee] hover:text-white hover:scale-110 active:scale-95"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <h3 className={headingClass}>Quick Navigation</h3>
          <ul className="space-y-2.5 text-body-sm text-outline">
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
          <ul className="space-y-2.5 text-body-sm text-outline">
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
          <ul className="space-y-2 text-body-sm text-outline">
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

      <div className="container-page relative flex flex-col items-center justify-between gap-4 border-t border-outline-variant/60 pt-5 text-label-sm text-outline md:flex-row">
        <p>
          © {new Date().getFullYear()} {SITE.legalName}. All rights reserved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <a
            href={SITE.whatsappCommunityUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-label-sm font-semibold text-on-surface transition-colors hover:text-primary"
          >
            <Icon name="groups" className="text-[18px] text-whatsapp-emerald" />
            Community &amp; Stories
          </a>
          <span className="hidden text-outline/40 sm:inline">•</span>
          <div className="flex items-center gap-2">
            <span className="text-label-xs font-semibold uppercase tracking-wider text-outline">
              Connect:
            </span>
            <a
              href={SITE.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="glass flex h-8 w-8 items-center justify-center rounded-full text-on-surface shadow-xs transition-all duration-200 hover:bg-primary hover:text-white hover:scale-110 active:scale-95"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
            <a
              href={SITE.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              title="Instagram"
              className="glass flex h-8 w-8 items-center justify-center rounded-full text-on-surface shadow-xs transition-all duration-200 hover:bg-gradient-to-tr hover:from-[#2457f5] hover:via-[#7c5cff] hover:to-[#22d3ee] hover:text-white hover:scale-110 active:scale-95"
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

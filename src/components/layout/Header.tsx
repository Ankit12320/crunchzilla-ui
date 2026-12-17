import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/common/Icon";
//import AnnouncementBar from "@/components/layout/AnnouncementBar";
import CartButton from "@/components/layout/CartButton";
import AccountButton from "@/components/layout/AccountButton";
import VisitorButton from "@/components/layout/VisitorButton";
import WishlistButton from "@/components/layout/WishlistButton";
import MobileNav from "@/components/layout/MobileNav";
import NavLinks from "@/components/layout/NavLinks";
import { IMAGES } from "@/constants/images";
import { SITE } from "@/constants/site";
import { whatsappLink } from "@/lib/whatsapp";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 pt-[max(0.75rem,env(safe-area-inset-top,0px))] sm:pt-4 pointer-events-none">
      {/* //<AnnouncementBar /> */}
      <div className="container-page">
        <div className="pointer-events-auto relative flex h-16 items-center justify-between gap-2 rounded-full px-3.5 sm:px-5 glass-strong shadow-glass border border-white/80 transition-all duration-300">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5 transition-opacity hover:opacity-95"
            aria-label="Crunchzilla Homepage"
          >
            <div className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-full ring-1 ring-outline-variant bg-white transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              <Image
                src={IMAGES.brand.logo}
                alt="Crunchzilla – Authentic & Healthy Products from Bihar"
                width={40}
                height={40}
                priority
                className="h-full w-full object-cover"
              />
            </div>
            <span className="flex flex-col whitespace-nowrap leading-tight">
              <span className="font-display text-title-sm sm:text-title-md font-bold tracking-tight text-on-surface transition-colors group-hover:text-primary whitespace-nowrap">
                {SITE.name}
              </span>
              <span className="hidden sm:block text-[11px] font-medium tracking-wide aurora-text whitespace-nowrap">
                Authentic Bihar Delicacies
              </span>
            </span>
          </Link>

          <NavLinks className="hidden items-center gap-1 lg:flex" />

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1a41cc] via-[#2457f5] to-[#7c5cff] px-3.5 py-2 text-label-md font-semibold text-white shadow-glow whitespace-nowrap transition-all duration-300 hover:shadow-glass-hover active:scale-95 md:inline-flex lg:hidden xl:inline-flex"
            >
              <Icon name="chat" className="text-[17px]" />
              WhatsApp Order
            </a>
            <VisitorButton />
            <AccountButton />
            <WishlistButton />
            <CartButton />
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}

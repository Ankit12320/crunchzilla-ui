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
    <header className="sticky top-0 z-40 bg-pure-parchment border-b border-outline-variant pt-[env(safe-area-inset-top,0px)] transition-colors">
      {/* //<AnnouncementBar /> */}
      <div className="container-page flex h-16 sm:h-[72px] items-center justify-between gap-2 sm:gap-4 xl:gap-5">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2 sm:gap-3 transition-opacity hover:opacity-95"
          aria-label="Crunchzilla Homepage"
        >
          <div className="relative h-10 w-10 sm:h-11 sm:w-11 shrink-0 overflow-hidden rounded-full border border-outline-variant bg-surface transition-transform duration-200 group-hover:scale-105">
            <Image
              src={IMAGES.brand.logo}
              alt="Crunchzilla – Authentic & Healthy Products from Bihar"
              width={44}
              height={44}
              priority
              className="h-full w-full object-cover"
            />
          </div>
          <span className="flex flex-col whitespace-nowrap leading-tight">
            <span className="font-display text-title-lg sm:text-[26px] font-bold tracking-tight text-primary transition-colors group-hover:text-roasted-terracotta whitespace-nowrap">
              {SITE.name}
            </span>
            <span className="hidden sm:block font-hand text-[15px] font-semibold tracking-normal text-roasted-terracotta whitespace-nowrap -mt-0.5">
              Authentic Bihar Delicacies
            </span>
          </span>
        </Link>

        <NavLinks className="hidden items-center gap-0.5 rounded-full border border-outline-variant bg-surface p-1 lg:flex" />

        <div className="flex items-center gap-1.5 rounded-[14px] border border-outline-variant bg-pure-parchment px-1.5 py-1 sm:px-2 shrink-0">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 rounded-[10px] bg-whatsapp-emerald px-3 py-2 text-label-md text-pure-parchment shadow-xs whitespace-nowrap transition-all hover:bg-secondary md:inline-flex lg:hidden xl:inline-flex"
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
    </header>
  );
}

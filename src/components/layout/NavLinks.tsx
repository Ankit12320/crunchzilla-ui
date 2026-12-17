"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/constants/site";
import { cn } from "@/lib/utils";

interface NavLinksProps {
  className?: string;
  onNavigate?: () => void;
}

export default function NavLinks({ className, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <nav className={className}>
      {NAV_LINKS.map(({ label, href }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative whitespace-nowrap rounded-full px-3.5 py-2 text-body-sm font-medium transition-all duration-300",
              active
                ? "bg-gradient-to-r from-[#eef4ff] to-[#7c5cff]/10 ring-1 ring-inset ring-[#bfd5ff]/70 text-[#1633a3] font-semibold"
                : "text-on-surface-variant hover:text-primary hover:bg-white/60"
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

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
              "relative whitespace-nowrap rounded-full px-3.5 py-1.5 text-body-sm font-medium transition-all duration-200",
              active
                ? "bg-pure-parchment border border-roasted-terracotta/20 text-roasted-terracotta font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_3px_10px_rgba(42,33,24,0.1)]"
                : "text-outline hover:text-on-surface"
            )}
          >
            {label}
            {active && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-[3px] left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-warm-amber"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}

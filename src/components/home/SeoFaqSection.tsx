"use client";

import { useState } from "react";
import Link from "next/link";
import Icon from "@/components/common/Icon";
import WindowReveal from "@/components/common/WindowReveal";
import { cn } from "@/lib/utils";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  badge: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "near-me-delivery",
    badge: "Nearby & Express Delivery",
    question: "Where can I buy authentic Makhana, Chana Sattu, Gaya Tilkut, and Katarni Chura near me?",
    answer:
      "You can order authentic Gaya Tilkut, 100% Pure Chana Sattu, Mithila Makhana (6+ HP, 5+ HP, 4+ HP & 7-flavour 90g boxes), and fragrant Katarni Chura directly from www.crunchzilla.in. We offer superfast 1-hour express delivery in Bangalore (Whitefield, Koramangala, Indiranagar, HSR Layout, Electronic City) and 1–3 day courier delivery across Patna, Gaya, Delhi NCR, Mumbai, Kolkata, Pune, Hyderabad, and pan-India.",
  },
  {
    id: "katarni-chura-spec",
    badge: "Katarni Chura (Bihar)",
    question: "What makes Crunchzilla's Katarni Chura from Bihar unique?",
    answer:
      "Our Katarni Chura is made from authentic GI-tagged heirloom Katarni paddy sourced directly from Bhagalpur, Bihar. Unlike heavily polished commercial poha, our Chura is naturally flattened without chemical bleaches. It is celebrated for its natural sweet aroma and tender soft crunch, making it the perfect pair for authentic Dahi-Chura, morning breakfast, or tea-time snacks.",
  },
  {
    id: "gaya-tilkut-fresh",
    badge: "Gaya Tilkut (Handmade)",
    question: "Is authentic Gaya Tilkut available fresh all year round?",
    answer:
      "Yes! Our traditional Karigars hand-pound fresh batches of Gaya Tilkut using slow-roasted white sesame seeds (til) and unrefined sugarcane jaggery (desi gud). Each box is packed in airtight, food-grade packaging to preserve its authentic melt-in-mouth crispness and winter aroma wherever you are.",
  },
  {
    id: "pure-chana-sattu",
    badge: "100% Pure Sattu",
    question: "How is Crunchzilla Chana Sattu roasted and prepared?",
    answer:
      "Crunchzilla Chana Sattu is prepared using 100% whole Bengal gram slow-roasted in traditional wood-fired sand and clay ovens. It is stone-ground fine, retaining 24g of natural plant protein and dietary fibre per 100g with zero adulteration, zero preservatives, and no added starch.",
  },
  {
    id: "whatsapp-ordering",
    badge: "Instant WhatsApp Order",
    question: "How do I order Tilkut, Sattu, Makhana, or Chura nearby on WhatsApp?",
    answer:
      "Ordering on WhatsApp is instant and effortless! Simply click the 'Order on WhatsApp' button on any product card or message our concierge at +91 7856019631. Choose your pack size (90g box, 250g, 500g, or 1kg) and delivery address for immediate order confirmation and live dispatch updates.",
  },
];

const DELIVERY_HUBS = [
  "Whitefield & Bellandur",
  "Koramangala & HSR Layout",
  "Indiranagar & MG Road",
  "Electronic City",
  "Patna & Gaya (Bihar)",
  "Delhi NCR, Noida & Gurugram",
  "Mumbai & Pune",
  "Hyderabad, Kolkata & Pan-India",
];

export default function SeoFaqSection() {
  const [openId, setOpenId] = useState<string | null>("near-me-delivery");

  const toggleFaq = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      aria-label="Frequently Asked Questions - Tilkut, Sattu, Makhana, and Katarni Chura Near You"
      className="w-full bg-surface py-14 md:py-20 border-t border-outline-variant"
    >
      <div className="container-page">
        <WindowReveal type="section">
          <div className="mx-auto max-w-3xl">
            {/* Section Header */}
            <div className="text-center space-y-2 mb-10">
              <span className="inline-block font-hand text-[28px] sm:text-[32px] font-bold leading-none text-roasted-terracotta">
                Frequently Asked Questions &amp; Local Delivery
              </span>

              <h2 className="font-display text-headline-lg-mobile sm:text-headline-lg font-semibold tracking-tight text-primary">
                Tilkut, Sattu, Makhana & Katarni Chura{" "}
                <span className="italic text-roasted-terracotta">Near You</span>
              </h2>
              <span
                aria-hidden="true"
                className="mx-auto mt-3 block h-[3px] w-14 rounded-sm bg-warm-amber"
              />

              <p className="text-body-md text-on-surface-variant max-w-2xl mx-auto pt-2">
                Everything you need to know about ordering authentic Bihar heritage delicacies,
                same-day dispatch, and 1-hour fast delivery in Bangalore and across India.
              </p>
            </div>

            {/* Accordion List */}
            <div className="space-y-3.5">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-[8px] bg-pure-parchment border border-outline-variant transition-colors hover:border-roasted-terracotta"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 p-5 sm:p-6 text-left transition-colors hover:bg-surface-container-low/50"
                    >
                      <div className="space-y-1">
                        <span className="inline-block rounded-md bg-surface-container px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary">
                          {item.badge}
                        </span>
                        <h3 className="font-display text-title-md sm:text-title-lg font-bold text-on-surface">
                          {item.question}
                        </h3>
                      </div>

                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface-container text-primary transition-transform duration-300",
                          isOpen && "rotate-180 bg-primary text-pure-parchment"
                        )}
                      >
                        <Icon name="expand_more" className="text-[20px]" />
                      </div>
                    </button>

                    {isOpen && (
                      <div className="border-t border-surface-container bg-surface-container-low/30 px-5 sm:px-6 py-4 animate-in fade-in-0 duration-200">
                        <p className="text-body-md text-on-surface-variant leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Local Delivery Footer Banner */}
            <div className="mt-8 rounded-2xl bg-gradient-to-r from-golden-sand/40 via-surface-container to-golden-sand/30 p-5 sm:p-6 border border-amber-900/10 flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
                <div>
                  <p className="font-display text-title-sm font-bold text-primary">
                    Need Fresh Makhana, Chana Sattu, Gaya Tilkut, or Chura Delivered Near You Today?
                  </p>
                  <p className="text-body-sm text-on-surface-variant mt-0.5">
                    1-hour express delivery in Bengaluru • 1–3 day shipping across Bihar &amp; all India.
                  </p>
                </div>

                <a
                  href="https://wa.me/917856019631?text=Hi%20Crunchzilla%2C%20I%20want%20to%20order%20fresh%20Makhana%2C%20Sattu%2C%20Tilkut%2C%20and%20Katarni%20Chura%20near%20me."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-full bg-whatsapp-emerald px-6 py-2.5 text-label-sm font-bold text-pure-parchment shadow-premium-sm transition-all hover:bg-secondary active:scale-95 whitespace-nowrap"
                >
                  <Icon name="chat" className="text-[17px]" />
                  <span>WhatsApp Instant Order</span>
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2 border-t border-amber-900/10">
                <span className="text-label-xs font-bold uppercase tracking-wider text-primary mr-1">
                  Delivering Near You:
                </span>
                {DELIVERY_HUBS.map((hub) => (
                  <span
                    key={hub}
                    className="rounded-full bg-pure-parchment/90 border border-amber-900/10 px-3 py-1 text-label-xs font-medium text-on-surface-variant"
                  >
                    {hub}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-2 border-t border-outline-variant/60 text-label-xs">
                <span className="font-bold uppercase tracking-wider text-primary mr-1">
                  Popular Searches:
                </span>
                <Link href="/shop/roasted-makhana" className="rounded-full bg-pure-parchment border border-outline-variant px-2.5 py-1 font-medium text-primary hover:border-roasted-terracotta transition-colors">
                  Roasted Makhana 6+ HP
                </Link>
                <Link href="/shop/flavoured-makhana" className="rounded-full bg-pure-parchment border border-outline-variant px-2.5 py-1 font-medium text-primary hover:border-roasted-terracotta transition-colors">
                  Flavoured Makhana (7 Flavours)
                </Link>
                <Link href="/shop/chana-sattu" className="rounded-full bg-pure-parchment border border-outline-variant px-2.5 py-1 font-medium text-primary hover:border-roasted-terracotta transition-colors">
                  Pure Chana Sattu
                </Link>
                <Link href="/shop/gaya-tilkut" className="rounded-full bg-pure-parchment border border-outline-variant px-2.5 py-1 font-medium text-primary hover:border-roasted-terracotta transition-colors">
                  Gaya Tilkut (Gud)
                </Link>
                <Link href="/shop/katarni-chura" className="rounded-full bg-pure-parchment border border-outline-variant px-2.5 py-1 font-medium text-primary hover:border-roasted-terracotta transition-colors">
                  Katarni Chura
                </Link>
                <Link href="/blog/makhana-wholesale-bulk-buying-guide" className="rounded-full bg-pure-parchment border border-outline-variant px-2.5 py-1 font-medium text-primary hover:border-roasted-terracotta transition-colors">
                  Makhana Wholesale Guide
                </Link>
              </div>
            </div>
          </div>
        </WindowReveal>
      </div>
    </section>
  );
}

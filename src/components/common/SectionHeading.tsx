import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  eyebrowClassName?: string;
}

/** Centered eyebrow + title + description used by home sections. */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  eyebrowClassName,
}: SectionHeadingProps) {
  return (
    <div className="mx-auto mb-12 max-w-2xl text-center">
      <span
        className={cn(
          "glass mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-label-xs font-semibold uppercase tracking-[0.12em] text-primary shadow-xs",
          eyebrowClassName
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#2457f5] to-[#22d3ee]" aria-hidden="true" />
        {eyebrow}
      </span>
      <h2 className="font-display text-headline-md sm:text-headline-lg font-extrabold text-on-surface tracking-tight leading-tight">
        {title}
      </h2>
      {description && (
        <p className="mt-3 text-body-md sm:text-body-lg text-on-surface-variant leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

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
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <span
        className={cn(
          "mb-1 inline-block font-hand text-[28px] sm:text-[34px] font-bold leading-none text-roasted-terracotta",
          eyebrowClassName
        )}
      >
        {eyebrow}
      </span>
      <h2 className="font-display text-headline-md sm:text-headline-lg font-semibold text-primary tracking-tight leading-tight">
        {title}
      </h2>
      <span
        aria-hidden="true"
        className="mx-auto mt-3.5 block h-[3px] w-14 rounded-sm bg-warm-amber"
      />
      {description && (
        <p className="mt-3 text-body-md sm:text-body-lg text-on-surface-variant leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}

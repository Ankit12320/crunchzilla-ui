import Icon from "@/components/common/Icon";
import FeedbackForm from "@/components/home/FeedbackForm";

export default function FeedbackSection() {
  return (
    <section className="w-full bg-surface py-14 border-t border-outline-variant">
      <div className="container-page max-w-4xl">
        <div className="relative overflow-hidden rounded-[14px] bg-pure-parchment p-6 sm:p-10 shadow-[0_4px_16px_-8px_rgba(31,46,74,0.18)] border border-outline-variant before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-warm-amber md:p-12">
          <div className="relative z-10 max-w-xl">
            <span className="mb-1 inline-block font-hand text-[26px] font-bold leading-none text-roasted-terracotta">
              Community Input
            </span>
            <h2 className="mb-2 font-display text-headline-md font-bold text-primary">
              Your feedback means a lot to us!
            </h2>
            <p className="mb-6 text-body-md text-on-surface-variant">
              We appreciate your input! Your thoughts help us improve and serve you better with
              recipes rooted in traditional excellence.
            </p>
            <FeedbackForm />
          </div>
          <div className="pointer-events-none absolute -right-8 -bottom-8 hidden opacity-10 md:block">
            <Icon name="volunteer_activism" className="text-[240px] text-primary" />
          </div>
        </div>
      </div>
    </section>
  );
}

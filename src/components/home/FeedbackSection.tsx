import Icon from "@/components/common/Icon";
import FeedbackForm from "@/components/home/FeedbackForm";

export default function FeedbackSection() {
  return (
    <section className="relative w-full overflow-hidden bg-surface py-14">
      <div aria-hidden="true" className="h-px w-full bg-aurora-line mb-10" />
      <div className="container-page max-w-4xl">
        <div className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10 shadow-glass md:p-12">
          <div className="relative z-10 max-w-xl">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#eef4ff] to-[#ede9fe] border border-outline-variant/60 px-3 py-1 text-label-xs font-semibold uppercase tracking-wider text-primary">
              Community Input
            </span>
            <h2 className="mb-2 font-display text-headline-md font-extrabold text-on-surface">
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

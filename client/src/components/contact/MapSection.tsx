import Reveal from "./Reveal";

type MapContent = {
  iframeTitle: string;
  addressLabel: string;
  addressValue: string;
  visitNote: string;
};

export default function MapSection({ content }: { content: MapContent }) {
  return (
    <section className="py-6 sm:py-10">
      <Reveal>
        <div className="overflow-hidden rounded-3xl border border-[#DCEDE8] bg-white shadow-[0_12px_24px_rgba(0,0,0,0.05)]">
          <div className="h-80 w-full sm:h-96">
            <iframe
              title={content.iframeTitle}
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3039.3640782495436!2d49.83843928459905!3d40.3786227978207!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x40307da68e144649%3A0xd88b1bb6b0fdfaca!2sNasimi%2C%20Baku!5e0!3m2!1sen!2saz!4v1774360119811!5m2!1sen!2saz"
              className="h-full w-full border-0"
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="bg-linear-to-r from-[#F5FBF9] to-[#EEF8F4] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-black/60">{content.addressLabel}</p>
            <p className="mt-1 text-sm font-semibold text-black">{content.addressValue}</p>
            <p className="mt-1 text-xs text-black/60">{content.visitNote}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

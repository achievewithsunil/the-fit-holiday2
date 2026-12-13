import {
  BRAND_HANDLE,
  CONSULTANT_NAME,
  CONSULTANT_PHONE_DISPLAY,
  WHATSAPP_BASE_URL,
} from '../data/packages';

interface FooterProps {
  onOpenPlanner: () => void;
  onOpenInquiries: () => void;
}

export function Footer({ onOpenPlanner, onOpenInquiries }: FooterProps) {
  return (
    <footer className="bg-light-primary text-light-on-primary py-10 md:py-14">
      <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-lg">
            <h2 className="font-headline text-[26px] leading-[32px] md:text-[34px] md:leading-[40px] font-bold text-light-on-primary">
              The World is Waiting.
            </h2>
            <p className="font-body text-[14px] leading-[22px] text-light-on-primary-container">
              Message {CONSULTANT_NAME} on WhatsApp for custom dates, group discounts, and train seat availability.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={WHATSAPP_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-surface-container-lowest text-light-primary hover:bg-light-surface-container-low transition-colors duration-150 font-body text-sm font-semibold whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                chat
              </span>
              <span>WhatsApp {CONSULTANT_PHONE_DISPLAY}</span>
            </a>

            <button
              type="button"
              onClick={onOpenPlanner}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded border border-light-on-primary-container/40 text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-body text-sm font-semibold whitespace-nowrap cursor-pointer"
            >
              <span>Request Custom Quote</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-light-primary-container flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px] text-light-on-primary-container">
          <p>© 2027 Thefit Holiday · {BRAND_HANDLE}</p>
          <div className="flex flex-wrap items-center gap-3">
            <span>Departures from Ambikapur · Bilaspur · Raipur</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenInquiries}
              className="underline underline-offset-4 hover:text-light-on-primary cursor-pointer"
            >
              Consultant Inquiries
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

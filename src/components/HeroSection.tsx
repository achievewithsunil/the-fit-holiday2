import { formatINR, HERO_IMAGE, HOLIDAY_PACKAGES, WHATSAPP_BASE_URL } from '../data/packages';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onOpenPlanner: () => void;
  onExplorePackages: () => void;
}

export function HeroSection({ onOpenPlanner, onExplorePackages }: HeroSectionProps) {
  const lowestPrice = Math.min(...HOLIDAY_PACKAGES.map((pkg) => pkg.startingPrice));

  return (
    <section className="py-10 md:py-16 px-4 md:px-6 max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-stretch">
        {/* Left Column: Proposition & Primary Actions */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-6">
          <div className="flex flex-col items-start gap-4">
            <p className="font-body text-xs md:text-sm font-medium text-light-secondary tracking-wide">
              Ambikapur to Manali · 12 Jan – 18 Jan
            </p>

            <h1 className="font-display text-[32px] leading-[38px] md:text-[46px] md:leading-[52px] lg:text-[54px] lg:leading-[60px] tracking-[-0.5px] lg:tracking-[-1px] font-bold text-light-on-surface text-balance">
              Unforgettable trips, planned from your city.
            </h1>

            <p className="font-body text-[15px] leading-[24px] md:text-[17px] md:leading-[27px] text-light-on-surface-variant max-w-xl">
              All-inclusive vacation consulting for Manali, Kashmir, and Goa—covering train travel, 3-star stays, daily meals, and sightseeing.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenPlanner}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-body text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>Plan my trip on WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={onExplorePackages}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-body text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
            >
              <span>Explore packages</span>
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-4 pt-4 border-t border-light-outline-variant text-xs text-light-on-surface-variant">
            <span>Departures from Ambikapur, Bilaspur &amp; Raipur</span>
            <span aria-hidden="true">·</span>
            <a
              href={WHATSAPP_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-light-primary hover:underline underline-offset-4"
            >
              @thefit.holiday
            </a>
          </div>
        </div>

        {/* Right Column: Featured Himalayan Visual Card */}
        <div className="lg:col-span-6 flex">
          <div className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-1.5 flex flex-col">
            <div className="rounded overflow-hidden h-56 sm:h-72 lg:h-full lg:min-h-[340px] bg-light-surface-container">
              <ResilientImage
                src={HERO_IMAGE.url}
                alt={HERO_IMAGE.alt}
                fallbackTitle="Himalayan Winter Departures"
                iconName="landscape"
              />
            </div>
            <div className="p-3 sm:p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-headline text-base font-semibold text-light-on-surface truncate">
                  Manali · Ujjain · Kashmir · Goa
                </p>
                <p className="font-body text-[13px] text-light-on-surface-variant truncate">
                  From Ambikapur, Bilaspur &amp; Raipur
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="font-body text-xs font-medium text-light-on-surface-variant block">
                  From
                </span>
                <span className="font-mono text-xl font-semibold text-light-primary tabular-nums">
                  {formatINR(lowestPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

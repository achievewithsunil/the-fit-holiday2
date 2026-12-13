import { useState } from 'react';
import {
  BoardingCity,
  BOARDING_CITIES,
  buildWhatsAppLink,
  CONSULTANT_NAME,
  formatINR,
  HolidayPackage,
  PackageTier,
} from '../data/packages';
import { ResilientImage } from './ResilientImage';

interface PackageDetailViewProps {
  pkg: HolidayPackage;
  onBack: () => void;
  onOpenBooking: (pkg: HolidayPackage, city: BoardingCity, tier: PackageTier, travelers: number) => void;
}

export function PackageDetailView({ pkg, onBack, onOpenBooking }: PackageDetailViewProps) {
  const [selectedTierId, setSelectedTierId] = useState<PackageTier['id']>(pkg.tiers[0].id);
  const [selectedCity, setSelectedCity] = useState<BoardingCity>(pkg.boardingCities[0]);
  const [travelers, setTravelers] = useState<number>(2);

  const selectedTier = pkg.tiers.find((t) => t.id === selectedTierId) || pkg.tiers[0];
  const totalEstimate = selectedTier.price * travelers;

  const whatsappMessage = `Hi ${CONSULTANT_NAME}, I want to book the *${pkg.title}* (${pkg.duration}) package.\n• Tier: ${selectedTier.name} (${formatINR(selectedTier.price)}/person)\n• Boarding City: ${selectedCity}\n• Travelers: ${travelers}\n• Estimated Total: ${formatINR(totalEstimate)}`;

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-6 md:py-10 flex flex-col gap-8">
      {/* Back navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 px-3 py-2 -ml-3 rounded text-sm font-medium text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">
            arrow_back
          </span>
          <span>All Packages</span>
        </button>

        <span className="font-mono text-xs md:text-sm font-medium text-light-on-surface-variant tabular-nums">
          {pkg.duration} · {pkg.nextBatchDate}
        </span>
      </div>

      {/* Top Split: Media + Interactive Pricing & Booking Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left: Photo & Highlights */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded overflow-hidden border border-light-outline-variant h-60 sm:h-80 md:h-96 bg-light-surface-container">
            <ResilientImage
              src={pkg.imageUrl}
              alt={pkg.imageAlt}
              fallbackTitle={pkg.title}
            />
          </div>

          <div className="flex flex-col gap-2">
            <p className="font-body text-xs md:text-sm font-medium text-light-secondary">
              {pkg.kicker} · {pkg.seatsNote}
            </p>
            <h1 className="font-display text-[28px] leading-[34px] md:text-[40px] md:leading-[46px] font-bold text-light-on-surface text-balance">
              {pkg.title}
            </h1>
            <p className="font-body text-[15px] leading-[24px] text-light-on-surface-variant">
              {pkg.subtitle}
            </p>
          </div>

          {/* Highlights */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-5 flex flex-col gap-3">
            <h2 className="font-headline text-lg font-semibold text-light-on-surface">
              Trip Highlights
            </h2>
            <ul className="flex flex-col gap-2.5">
              {pkg.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-2.5 text-sm text-light-on-surface-variant"
                >
                  <span
                    className="material-symbols-outlined text-base text-light-primary mt-0.5 shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Day-by-Day Itinerary */}
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-2xl font-bold text-light-on-surface">
              Day-by-Day Itinerary
            </h2>
            <div className="flex flex-col divide-y divide-light-outline-variant border border-light-outline-variant rounded bg-light-surface-container-lowest">
              {pkg.itinerary.map((step) => (
                <div key={step.day} className="p-4 md:p-5 flex flex-col sm:flex-row gap-2 sm:gap-5">
                  <span className="font-mono text-xs md:text-sm font-semibold text-light-secondary shrink-0 sm:w-24 pt-0.5 tabular-nums">
                    {step.day}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-headline text-base font-semibold text-light-on-surface">
                      {step.title}
                    </h3>
                    <p className="font-body text-sm leading-[22px] text-light-on-surface-variant">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Included & Excluded */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-3">
              <h3 className="font-headline text-base font-semibold text-light-primary">
                What is Included
              </h3>
              <ul className="flex flex-col gap-2 text-sm text-light-on-surface-variant">
                {pkg.included.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-light-primary font-semibold" aria-hidden="true">
                      +
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 flex flex-col gap-3">
              <h3 className="font-headline text-base font-semibold text-light-on-surface">
                Exclusions
              </h3>
              <ul className="flex flex-col gap-2 text-sm text-light-on-surface-variant">
                {pkg.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-light-outline font-semibold" aria-hidden="true">
                      –
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Sticky Booking & Tier Configurator */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-light-surface-container-lowest border border-light-outline-variant rounded p-5 md:p-6 flex flex-col gap-5">
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-light-outline-variant">
            <div>
              <span className="font-body text-xs text-light-on-surface-variant block">
                Selected tier per person
              </span>
              <span className="font-mono text-3xl font-semibold text-light-primary tabular-nums">
                {formatINR(selectedTier.price)}
              </span>
            </div>
            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
              {pkg.duration}
            </span>
          </div>

          {/* Tier Selection */}
          <div className="flex flex-col gap-2.5">
            <span className="font-body text-xs font-semibold text-light-on-surface">
              1. Choose Travel Tier
            </span>
            <div className="flex flex-col gap-2">
              {pkg.tiers.map((tier) => {
                const isSelected = tier.id === selectedTier.id;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`w-full text-left p-3.5 rounded border transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-light-surface-container-low border-light-primary'
                        : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-outline'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-headline text-sm font-semibold text-light-on-surface">
                        {tier.name}
                      </span>
                      <span className="font-mono text-sm font-semibold text-light-primary tabular-nums">
                        {formatINR(tier.price)}
                      </span>
                    </div>
                    <p className="font-body text-xs text-light-on-surface-variant mt-1">
                      {tier.summary}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Tier Perks */}
          <ul className="bg-light-surface-container-low rounded p-3 flex flex-col gap-1.5 text-xs text-light-on-surface-variant">
            {selectedTier.perks.map((perk) => (
              <li key={perk} className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-light-primary" aria-hidden="true">
                  done
                </span>
                <span>{perk}</span>
              </li>
            ))}
          </ul>

          {/* Boarding City & Traveler Count */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="detail-boarding-city"
                className="font-body text-xs font-semibold text-light-on-surface"
              >
                2. Boarding City
              </label>
              <select
                id="detail-boarding-city"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value as BoardingCity)}
                className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {BOARDING_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-body text-xs font-semibold text-light-on-surface">
                3. Travelers
              </span>
              <div className="min-h-[44px] flex items-center justify-between border border-light-outline-variant rounded bg-light-surface-container-lowest px-2">
                <button
                  type="button"
                  aria-label="Decrease travelers"
                  onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                  className="w-9 h-9 flex items-center justify-center rounded hover:bg-light-surface-container text-light-primary font-semibold cursor-pointer"
                >
                  −
                </button>
                <span className="font-mono text-sm font-semibold text-light-on-surface tabular-nums">
                  {travelers} {travelers === 1 ? 'Person' : 'People'}
                </span>
                <button
                  type="button"
                  aria-label="Increase travelers"
                  onClick={() => setTravelers((n) => Math.min(20, n + 1))}
                  className="w-9 h-9 flex items-center justify-center rounded hover:bg-light-surface-container text-light-primary font-semibold cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Total Calculation */}
          <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-2">
            <span className="font-body text-sm text-light-on-surface-variant">
              Estimated Total ({travelers} × {formatINR(selectedTier.price)})
            </span>
            <span className="font-mono text-xl font-semibold text-light-primary tabular-nums">
              {formatINR(totalEstimate)}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2.5">
            <a
              href={buildWhatsAppLink(whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-body text-sm font-semibold"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                chat
              </span>
              <span>Book via WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => onOpenBooking(pkg, selectedCity, selectedTier, travelers)}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-body text-sm font-semibold cursor-pointer"
            >
              <span>Request Callback / Seat Hold</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

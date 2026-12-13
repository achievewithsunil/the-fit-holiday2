import { useState } from 'react';
import {
  BoardingCity,
  BOARDING_CITIES,
  formatINR,
  HOLIDAY_PACKAGES,
  HolidayPackage,
  PackageCategory,
} from '../data/packages';
import { ResilientImage } from './ResilientImage';

interface PackagesSectionProps {
  onSelectPackage: (pkg: HolidayPackage) => void;
  onBookPackage: (pkg: HolidayPackage, city?: BoardingCity) => void;
}

const CATEGORY_TABS: { id: PackageCategory; label: string }[] = [
  { id: 'all', label: 'All Trips' },
  { id: 'mountains', label: 'Mountains' },
  { id: 'spiritual', label: 'Spiritual' },
  { id: 'coastal', label: 'Coastal' },
];

export function PackagesSection({ onSelectPackage, onBookPackage }: PackagesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PackageCategory>('all');
  const [selectedCity, setSelectedCity] = useState<BoardingCity>('Ambikapur');

  const filteredPackages = HOLIDAY_PACKAGES.filter((pkg) => {
    const matchesCategory = activeCategory === 'all' || pkg.category === activeCategory;
    const matchesCity = pkg.boardingCities.includes(selectedCity);
    return matchesCategory && matchesCity;
  });

  const displayTitleForCity = (pkg: HolidayPackage) => {
    if (pkg.id === 'manali') return `${selectedCity} to Manali`;
    if (pkg.id === 'ujjain') return `${selectedCity} to Ujjain Yatra`;
    return pkg.title;
  };

  return (
    <section id="packages" className="py-10 md:py-16 px-4 md:px-6 max-w-6xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="font-headline text-[26px] leading-[32px] md:text-[36px] md:leading-[44px] tracking-[-0.25px] md:tracking-[-0.5px] font-bold text-light-on-surface">
            Curated holiday packages
          </h2>
          <p className="font-body text-[13px] md:text-[15px] text-light-on-surface-variant">
            Per-person pricing with Sleeper, 3rd AC &amp; Luxury options.
          </p>
        </div>

        {/* Boarding City Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-body text-xs font-medium text-light-on-surface-variant mr-1">
            Boarding from:
          </span>
          <div
            role="group"
            aria-label="Select departure city"
            className="inline-flex items-center p-1 bg-light-surface-container border border-light-outline-variant rounded-md"
          >
            {BOARDING_CITIES.map((city) => (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCity === city
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Category Filter Tabs */}
      <div
        role="tablist"
        aria-label="Filter packages by destination type"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeCategory === tab.id}
            onClick={() => setActiveCategory(tab.id)}
            className={`min-h-[40px] px-4 py-2 text-xs sm:text-sm font-medium rounded border transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              activeCategory === tab.id
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Package Cards Grid */}
      {filteredPackages.length === 0 ? (
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-8 text-center flex flex-col items-center gap-3">
          <p className="font-headline text-lg font-semibold text-light-on-surface">
            No packages match this filter
          </p>
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className="min-h-[44px] px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-medium cursor-pointer"
          >
            Show all packages
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          {filteredPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-light-outline"
            >
              <div>
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg)}
                  className="w-full h-48 sm:h-56 bg-light-surface-container overflow-hidden block text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-light-primary"
                  aria-label={`View details for ${displayTitleForCity(pkg)}`}
                >
                  <ResilientImage
                    src={pkg.imageUrl}
                    alt={pkg.imageAlt}
                    fallbackTitle={pkg.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </button>

                <div className="p-4 md:p-5 flex flex-col gap-2">
                  {/* Unboxed typographic metadata row */}
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-body font-medium text-light-secondary">
                      {pkg.kicker}
                    </span>
                    <span className="font-mono font-medium text-light-on-surface-variant tabular-nums">
                      {pkg.duration}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPackage(pkg)}
                    className="text-left cursor-pointer group"
                  >
                    <h3 className="font-headline text-xl font-semibold text-light-on-surface group-hover:text-light-primary transition-colors">
                      {displayTitleForCity(pkg)}
                    </h3>
                  </button>

                  <p className="font-body text-[13px] leading-[20px] text-light-on-surface-variant">
                    {pkg.subtitle}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 md:px-5 md:pb-5">
                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
                  <div>
                    <span className="font-body text-xs font-medium text-light-on-surface-variant block">
                      {pkg.priceLabel}
                    </span>
                    <span className="font-mono text-2xl font-semibold text-light-primary tabular-nums">
                      {formatINR(pkg.startingPrice)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectPackage(pkg)}
                      className="min-h-[44px] inline-flex items-center justify-center px-3.5 py-2 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors duration-150 font-body text-sm font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookPackage(pkg, selectedCity)}
                      className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 font-body text-sm font-semibold whitespace-nowrap cursor-pointer"
                    >
                      Book
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

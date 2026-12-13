/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { Footer } from './components/Footer';
import { FounderSection } from './components/FounderSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InclusionsSection } from './components/InclusionsSection';
import { PackageDetailView } from './components/PackageDetailView';
import { PackagesSection } from './components/PackagesSection';
import {
  BoardingCity,
  HOLIDAY_PACKAGES,
  HolidayPackage,
  PackageTier,
} from './data/packages';

interface PlannerState {
  isOpen: boolean;
  pkg?: HolidayPackage;
  city?: BoardingCity;
  tierId?: PackageTier['id'];
  travelers?: number;
}

export default function App() {
  const [selectedPackage, setSelectedPackage] = useState<HolidayPackage | null>(null);
  const [planner, setPlanner] = useState<PlannerState>({ isOpen: false });

  const handleSelectPackage = (pkg: HolidayPackage) => {
    setSelectedPackage(pkg);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setSelectedPackage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPlanner = (
    pkg?: HolidayPackage,
    city: BoardingCity = 'Ambikapur',
    tierId: PackageTier['id'] = 'sleeper',
    travelers: number = 2
  ) => {
    setPlanner({
      isOpen: true,
      pkg: pkg || selectedPackage || HOLIDAY_PACKAGES[0],
      city,
      tierId,
      travelers,
    });
  };

  const handleExplorePackages = () => {
    document.getElementById('packages')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <Header
        onNavigateHome={handleNavigateHome}
        onOpenPlanner={() => handleOpenPlanner()}
        isDetailView={Boolean(selectedPackage)}
      />

      <main className="flex-1">
        {selectedPackage ? (
          <PackageDetailView
            pkg={selectedPackage}
            onBack={handleNavigateHome}
            onOpenBooking={(pkg, city, tier, travelers) =>
              handleOpenPlanner(pkg, city, tier.id, travelers)
            }
          />
        ) : (
          <>
            <HeroSection
              onOpenPlanner={() => handleOpenPlanner(HOLIDAY_PACKAGES[0])}
              onExplorePackages={handleExplorePackages}
            />
            <InclusionsSection />
            <PackagesSection
              onSelectPackage={handleSelectPackage}
              onBookPackage={(pkg, city) => handleOpenPlanner(pkg, city)}
            />
            <FounderSection />
          </>
        )}
      </main>

      <Footer onOpenPlanner={() => handleOpenPlanner()} />

      <BookingModal
        isOpen={planner.isOpen}
        initialPackage={planner.pkg}
        initialCity={planner.city}
        initialTierId={planner.tierId}
        initialTravelers={planner.travelers}
        onClose={() => setPlanner((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}

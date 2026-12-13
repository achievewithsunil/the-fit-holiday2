/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BookingModal } from './components/BookingModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { FounderSection } from './components/FounderSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { InclusionsSection } from './components/InclusionsSection';
import { InquiriesDashboard } from './components/InquiriesDashboard';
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

type ActiveView = 'home' | 'detail' | 'inquiries';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedPackage, setSelectedPackage] = useState<HolidayPackage | null>(null);
  const [planner, setPlanner] = useState<PlannerState>({ isOpen: false });

  const handleSelectPackage = (pkg: HolidayPackage) => {
    setSelectedPackage(pkg);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateHome = () => {
    setSelectedPackage(null);
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInquiries = () => {
    setActiveView('inquiries');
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
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
        <Header
          onNavigateHome={handleNavigateHome}
          onOpenPlanner={() => handleOpenPlanner()}
          onOpenInquiries={handleOpenInquiries}
          isSubView={activeView !== 'home'}
          isInquiriesView={activeView === 'inquiries'}
        />

        <main className="flex-1">
          {activeView === 'inquiries' ? (
            <InquiriesDashboard
              onBackHome={handleNavigateHome}
              onOpenPlanner={() => handleOpenPlanner()}
            />
          ) : activeView === 'detail' && selectedPackage ? (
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

        <Footer
          onOpenPlanner={() => handleOpenPlanner()}
          onOpenInquiries={handleOpenInquiries}
        />

        <BookingModal
          isOpen={planner.isOpen}
          initialPackage={planner.pkg}
          initialCity={planner.city}
          initialTierId={planner.tierId}
          initialTravelers={planner.travelers}
          onClose={() => setPlanner((prev) => ({ ...prev, isOpen: false }))}
        />
      </div>
    </ErrorBoundary>
  );
}

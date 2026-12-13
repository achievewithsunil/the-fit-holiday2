import { WHATSAPP_BASE_URL } from '../data/packages';

interface HeaderProps {
  onNavigateHome: () => void;
  onOpenPlanner: () => void;
  onOpenInquiries: () => void;
  isSubView: boolean;
  isInquiriesView: boolean;
}

export function Header({
  onNavigateHome,
  onOpenPlanner,
  onOpenInquiries,
  isSubView,
  isInquiriesView,
}: HeaderProps) {
  const scrollToSection = (sectionId: string) => {
    if (isSubView) {
      onNavigateHome();
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-2 text-light-primary font-headline text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary rounded-sm"
        >
          <span className="material-symbols-outlined text-xl" aria-hidden="true">
            landscape
          </span>
          <span>Thefit Holiday</span>
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-light-on-surface-variant"
        >
          <button
            type="button"
            onClick={() => scrollToSection('packages')}
            className="hover:text-light-primary hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Packages
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('inclusions')}
            className="hover:text-light-primary hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Inclusions
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('group-trips')}
            className="hover:text-light-primary hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Group Trips
          </button>
          <button
            type="button"
            onClick={onOpenPlanner}
            className="hover:text-light-primary hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-2"
          >
            Plan Trip
          </button>
          <button
            type="button"
            onClick={onOpenInquiries}
            className={`hover:text-light-primary hover:underline underline-offset-4 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer py-2 ${
              isInquiriesView ? 'text-light-primary underline font-semibold' : ''
            }`}
          >
            Inquiries
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          <a
            href={WHATSAPP_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-150 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              chat
            </span>
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </header>
  );
}

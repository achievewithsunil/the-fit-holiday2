import { FormEvent, useEffect, useState } from 'react';
import {
  BoardingCity,
  BOARDING_CITIES,
  CONSULTANT_NAME,
  formatINR,
  HOLIDAY_PACKAGES,
  HolidayPackage,
  PackageTier,
} from '../data/packages';
import {
  buildFormattedQueryText,
  buildOwnerWhatsAppShareUrl,
  createTripInquiry,
  INQUIRY_CONSTRAINTS,
} from '../lib/inquiries';

interface BookingModalProps {
  isOpen: boolean;
  initialPackage?: HolidayPackage;
  initialCity?: BoardingCity;
  initialTierId?: PackageTier['id'];
  initialTravelers?: number;
  onClose: () => void;
}

interface GeneratedSummary {
  inquiryRef: string;
  queryText: string;
  whatsappUrl: string;
  packageTitle: string;
  duration: string;
  tierName: string;
  boardingCity: BoardingCity;
  travelers: number;
  preferredBatch: string;
  fullName: string;
  phone: string;
  estimatedTotal: number;
  savedToDatabase: boolean;
}

export function BookingModal({
  isOpen,
  initialPackage,
  initialCity = 'Ambikapur',
  initialTierId = 'sleeper',
  initialTravelers = 2,
  onClose,
}: BookingModalProps) {
  const [packageId, setPackageId] = useState<string>(
    initialPackage?.id || HOLIDAY_PACKAGES[0].id
  );
  const [city, setCity] = useState<BoardingCity>(initialCity);
  const [tierId, setTierId] = useState<PackageTier['id']>(initialTierId);
  const [travelers, setTravelers] = useState<number>(initialTravelers);
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [preferredMonth, setPreferredMonth] = useState<string>(
    initialPackage?.nextBatchDate || HOLIDAY_PACKAGES[0].nextBatchDate
  );
  const [error, setError] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [summary, setSummary] = useState<GeneratedSummary | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      const targetPkg = initialPackage || HOLIDAY_PACKAGES[0];
      setPackageId(targetPkg.id);
      setCity(initialCity);
      setTierId(initialTierId);
      setTravelers(initialTravelers);
      setPreferredMonth(targetPkg.nextBatchDate);
      setError('');
      setSummary(null);
      setCopied(false);
    }
  }, [isOpen, initialPackage, initialCity, initialTierId, initialTravelers]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedPackage =
    HOLIDAY_PACKAGES.find((p) => p.id === packageId) || HOLIDAY_PACKAGES[0];
  const selectedTier =
    selectedPackage.tiers.find((t) => t.id === tierId) || selectedPackage.tiers[0];
  const estimatedTotal = selectedTier.price * travelers;
  const cleanPhone = phone.replace(/\D/g, '');

  const handlePackageChange = (nextId: string) => {
    setPackageId(nextId);
    const nextPkg = HOLIDAY_PACKAGES.find((p) => p.id === nextId);
    if (nextPkg) {
      setPreferredMonth(nextPkg.nextBatchDate);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = fullName.trim();

    if (trimmedName.length < INQUIRY_CONSTRAINTS.fullNameMin) {
      setError('Please enter your full name.');
      return;
    }
    if (!INQUIRY_CONSTRAINTS.phonePattern.test(cleanPhone)) {
      setError('Please enter a valid 10-digit WhatsApp or mobile number.');
      return;
    }

    setError('');
    setIsSaving(true);

    try {
      const saved = await createTripInquiry({
        packageId: selectedPackage.id as 'manali' | 'ujjain' | 'kashmir' | 'goa',
        packageTitle: selectedPackage.title,
        duration: selectedPackage.duration,
        tierId: selectedTier.id,
        tierName: selectedTier.name,
        boardingCity: city,
        travelers,
        preferredBatch: preferredMonth,
        fullName: trimmedName,
        phone: cleanPhone,
        unitPrice: selectedTier.price,
      });

      const queryText = buildFormattedQueryText({
        inquiryRef: saved.inquiryRef,
        packageTitle: selectedPackage.title,
        duration: selectedPackage.duration,
        tierName: selectedTier.name,
        unitPrice: selectedTier.price,
        boardingCity: city,
        travelers,
        preferredBatch: preferredMonth,
        fullName: saved.fullName,
        phone: saved.phone,
        estimatedTotal: saved.estimatedTotal,
      });

      setSummary({
        inquiryRef: saved.inquiryRef,
        queryText,
        whatsappUrl: buildOwnerWhatsAppShareUrl(queryText),
        packageTitle: selectedPackage.title,
        duration: selectedPackage.duration,
        tierName: selectedTier.name,
        boardingCity: city,
        travelers,
        preferredBatch: preferredMonth,
        fullName: saved.fullName,
        phone: saved.phone,
        estimatedTotal: saved.estimatedTotal,
        savedToDatabase: true,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes('Quota exceeded')) {
        setError('Daily inquiry storage quota reached. You can still share your query directly via WhatsApp.');
      } else {
        setError('Could not save your inquiry right now. Please try again or message us directly on WhatsApp.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary.queryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const directQueryPreview = buildFormattedQueryText({
    inquiryRef: 'TFH-DIRECT',
    packageTitle: selectedPackage.title,
    duration: selectedPackage.duration,
    tierName: selectedTier.name,
    unitPrice: selectedTier.price,
    boardingCity: city,
    travelers,
    preferredBatch: preferredMonth,
    fullName: fullName.trim() || 'Traveler',
    phone: cleanPhone || 'Not provided',
    estimatedTotal,
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-light-surface border border-light-outline-variant rounded-t-2xl sm:rounded-lg max-h-[92vh] overflow-y-auto p-5 md:p-6 flex flex-col gap-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-light-outline-variant">
          <div>
            <h2
              id="booking-modal-title"
              className="font-headline text-xl font-bold text-light-on-surface"
            >
              Plan Your Trip with {CONSULTANT_NAME}
            </h2>
            <p className="font-body text-xs text-light-on-surface-variant mt-0.5">
              Generate your saved trip summary query and share it via WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trip planner"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded hover:bg-light-surface-container text-light-on-surface-variant cursor-pointer -mr-2 -mt-2"
          >
            <span className="material-symbols-outlined text-xl" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {summary ? (
          <div className="flex flex-col gap-4 py-1">
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-light-primary font-headline text-base font-semibold">
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    check_circle
                  </span>
                  <span>Trip Summary Saved</span>
                </div>
                <span className="font-mono text-xs font-semibold text-light-secondary tabular-nums">
                  {summary.inquiryRef}
                </span>
              </div>

              <p className="font-body text-xs text-light-on-surface-variant">
                Your inquiry has been logged for {CONSULTANT_NAME}. Share the query below on WhatsApp for fastest seat confirmation.
              </p>

              {/* Formatted Query Summary Box */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-3.5 text-xs font-body text-light-on-surface flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-light-on-surface-variant">Package</span>
                  <span className="font-semibold text-right">
                    {summary.packageTitle} ({summary.duration})
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-light-on-surface-variant">Tier &amp; Travelers</span>
                  <span className="font-medium text-right">
                    {summary.tierName} · {summary.travelers}{' '}
                    {summary.travelers === 1 ? 'Person' : 'People'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-light-on-surface-variant">Boarding &amp; Batch</span>
                  <span className="font-medium text-right">
                    {summary.boardingCity} · {summary.preferredBatch}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-light-on-surface-variant">Contact</span>
                  <span className="font-medium text-right">
                    {summary.fullName} · {summary.phone}
                  </span>
                </div>
                <div className="pt-2 mt-1 border-t border-light-outline-variant flex items-center justify-between gap-2">
                  <span className="text-light-on-surface-variant font-medium">
                    Estimated Total
                  </span>
                  <span className="font-mono text-base font-semibold text-light-primary tabular-nums">
                    {formatINR(summary.estimatedTotal)}
                  </span>
                </div>
              </div>
            </div>

            <a
              href={summary.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-body text-sm font-semibold"
            >
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                chat
              </span>
              <span>Share Query on WhatsApp</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopySummary}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium text-light-primary hover:bg-light-surface-container-low cursor-pointer"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  {copied ? 'done' : 'content_copy'}
                </span>
                <span>{copied ? 'Copied' : 'Copy Query'}</span>
              </button>

              <button
                type="button"
                onClick={() => setSummary(null)}
                className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm font-medium text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
              >
                New Query
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Destination Select */}
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="planner-package"
                className="font-body text-xs font-semibold text-light-on-surface"
              >
                Destination Package
              </label>
              <select
                id="planner-package"
                value={packageId}
                onChange={(e) => handlePackageChange(e.target.value)}
                className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {HOLIDAY_PACKAGES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.duration}) — From {formatINR(p.startingPrice)}
                  </option>
                ))}
              </select>
            </div>

            {/* Tier & Boarding City */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-tier"
                  className="font-body text-xs font-semibold text-light-on-surface"
                >
                  Travel Tier
                </label>
                <select
                  id="planner-tier"
                  value={selectedTier.id}
                  onChange={(e) => setTierId(e.target.value as PackageTier['id'])}
                  className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  {selectedPackage.tiers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({formatINR(t.price)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-city"
                  className="font-body text-xs font-semibold text-light-on-surface"
                >
                  Boarding City
                </label>
                <select
                  id="planner-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value as BoardingCity)}
                  className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  {BOARDING_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Travelers & Preferred Batch */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="font-body text-xs font-semibold text-light-on-surface">
                  Number of Travelers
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
                    {travelers}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase travelers"
                    onClick={() => setTravelers((n) => Math.min(25, n + 1))}
                    className="w-9 h-9 flex items-center justify-center rounded hover:bg-light-surface-container text-light-primary font-semibold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-batch"
                  className="font-body text-xs font-semibold text-light-on-surface"
                >
                  Preferred Batch
                </label>
                <select
                  id="planner-batch"
                  value={preferredMonth}
                  onChange={(e) => setPreferredMonth(e.target.value)}
                  className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  <option value={selectedPackage.nextBatchDate}>
                    Next Batch ({selectedPackage.nextBatchDate})
                  </option>
                  <option value="February 2027">February 2027</option>
                  <option value="March 2027">March 2027</option>
                  <option value="Custom Group Date">Custom Group Date</option>
                </select>
              </div>
            </div>

            {/* Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-name"
                  className="font-body text-xs font-semibold text-light-on-surface"
                >
                  Your Name
                </label>
                <input
                  id="planner-name"
                  type="text"
                  maxLength={INQUIRY_CONSTRAINTS.fullNameMax}
                  placeholder="e.g. Priya Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="planner-phone"
                  className="font-body text-xs font-semibold text-light-on-surface"
                >
                  WhatsApp / Mobile Number
                </label>
                <input
                  id="planner-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={15}
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary"
                />
              </div>
            </div>

            {error && (
              <p className="text-xs font-medium text-light-error" role="alert">
                {error}
              </p>
            )}

            {/* Cost Summary */}
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded p-3.5 flex items-center justify-between gap-2">
              <div>
                <span className="font-body text-xs text-light-on-surface-variant block">
                  Estimated Total ({travelers} × {formatINR(selectedTier.price)})
                </span>
                <span className="font-body text-xs text-light-on-surface-variant">
                  Includes train, hotel, meals &amp; cabs
                </span>
              </div>
              <span className="font-mono text-xl font-semibold text-light-primary tabular-nums">
                {formatINR(estimatedTotal)}
              </span>
            </div>

            {/* Submit & Direct WhatsApp */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-60 transition-colors font-body text-sm font-semibold cursor-pointer"
              >
                <span>{isSaving ? 'Saving Query...' : 'Generate Trip Summary'}</span>
              </button>
              <a
                href={buildOwnerWhatsAppShareUrl(directQueryPreview)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors font-body text-sm font-semibold whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  chat
                </span>
                <span>WhatsApp Now</span>
              </a>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

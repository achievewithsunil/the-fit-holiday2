import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { useEffect, useMemo, useState } from 'react';
import { formatINR } from '../data/packages';
import { auth, googleProvider, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import {
  buildCustomerFollowUpWhatsAppUrl,
  buildFormattedQueryText,
  buildOwnerWhatsAppShareUrl,
  checkIsAdminUser,
  deleteTripInquiry,
  INQUIRY_CONSTRAINTS,
  InquiryStatus,
  subscribeToInquiries,
  TripInquiryRecord,
  updateInquiryFollowUp,
} from '../lib/inquiries';

interface InquiriesDashboardProps {
  onBackHome: () => void;
  onOpenPlanner: () => void;
}

const STATUS_OPTIONS: { id: InquiryStatus; label: string }[] = [
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'archived', label: 'Archived' },
];

const FILTER_TABS: { id: 'all' | InquiryStatus; label: string }[] = [
  { id: 'all', label: 'All Queries' },
  { id: 'new', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'archived', label: 'Archived' },
];

function formatInquiryDate(record: TripInquiryRecord): string {
  if (!record.createdAt) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(record.createdAt.toDate());
  } catch {
    return 'Recent';
  }
}

export function InquiriesDashboard({ onBackHome, onOpenPlanner }: InquiriesDashboardProps) {
  const [authReady, setAuthReady] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');

  const [inquiries, setInquiries] = useState<TripInquiryRecord[]>([]);
  const [loadingList, setLoadingList] = useState<boolean>(false);
  const [listError, setListError] = useState<string>('');

  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError('');
      setListError('');

      if (!nextUser) {
        setIsAdmin(false);
        setInquiries([]);
        setAuthReady(true);
        return;
      }

      setCheckingRole(true);
      try {
        const allowed = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(allowed);
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  const uid = user?.uid ?? null;

  useEffect(() => {
    if (!authReady || !uid || !isAdmin) return;

    setLoadingList(true);
    setListError('');

    const unsubscribe = subscribeToInquiries(
      (items) => {
        setInquiries(items);
        setLoadingList(false);
      },
      (err) => {
        setLoadingList(false);
        if (err.message.includes('Quota exceeded')) {
          setListError(
            'Daily Firestore read quota has been reached. Quota resets daily at midnight Pacific.'
          );
        } else {
          setListError('Unable to load inquiries right now. Check your permissions and try again.');
        }
      }
    );

    return unsubscribe;
  }, [authReady, uid, isAdmin]);

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google sign-in could not be completed. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleStatusChange = async (inquiryId: string, nextStatus: InquiryStatus) => {
    setSavingId(inquiryId);
    try {
      await updateInquiryFollowUp(inquiryId, { status: nextStatus });
    } catch {
      setListError('Could not update inquiry status. Please retry.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNote = async (inquiry: TripInquiryRecord) => {
    const draft = noteDrafts[inquiry.id] ?? inquiry.notes;
    setSavingId(inquiry.id);
    try {
      await updateInquiryFollowUp(inquiry.id, { notes: draft });
    } catch {
      setListError('Could not save consultant note. Please retry.');
    } finally {
      setSavingId(null);
    }
  };

  const handleMarkShared = async (inquiry: TripInquiryRecord) => {
    if (inquiry.whatsappShared) return;
    try {
      await updateInquiryFollowUp(inquiry.id, { whatsappShared: true });
    } catch {
      // Non-blocking when launching external WhatsApp link
    }
  };

  const handleDelete = async (inquiryId: string) => {
    setSavingId(inquiryId);
    try {
      await deleteTripInquiry(inquiryId);
      setConfirmDeleteId(null);
    } catch {
      setListError('Could not delete inquiry. Please retry.');
    } finally {
      setSavingId(null);
    }
  };

  const handleCopyQuery = async (inquiry: TripInquiryRecord) => {
    const text = buildFormattedQueryText({
      inquiryRef: inquiry.inquiryRef,
      packageTitle: inquiry.packageTitle,
      duration: inquiry.duration,
      tierName: inquiry.tierName,
      unitPrice: inquiry.unitPrice,
      boardingCity: inquiry.boardingCity,
      travelers: inquiry.travelers,
      preferredBatch: inquiry.preferredBatch,
      fullName: inquiry.fullName,
      phone: inquiry.phone,
      estimatedTotal: inquiry.estimatedTotal,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(inquiry.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.inquiryRef.toLowerCase().includes(q) ||
        item.packageTitle.toLowerCase().includes(q) ||
        item.boardingCity.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = inquiries.length;
    const newCount = inquiries.filter((i) => i.status === 'new').length;
    const confirmedCount = inquiries.filter((i) => i.status === 'confirmed').length;
    const pipelineValue = inquiries
      .filter((i) => i.status !== 'archived')
      .reduce((sum, i) => sum + i.estimatedTotal, 0);
    return { total, newCount, confirmedCount, pipelineValue };
  }, [inquiries]);

  return (
    <section className="max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-12 flex flex-col gap-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 -ml-3 rounded text-sm font-medium text-light-primary hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" aria-hidden="true">
              arrow_back
            </span>
            <span>Home</span>
          </button>
          <span className="text-light-outline-variant" aria-hidden="true">
            /
          </span>
          <h1 className="font-headline text-xl md:text-2xl font-bold text-light-on-surface">
            Trip Inquiries
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenPlanner}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low text-sm font-semibold whitespace-nowrap cursor-pointer"
          >
            New Trip Query
          </button>

          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded border border-light-outline-variant text-sm font-medium text-light-on-surface-variant hover:text-light-on-surface hover:bg-light-surface-container-low whitespace-nowrap cursor-pointer"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>

      {/* Loading Auth State */}
      {!authReady || checkingRole ? (
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center text-sm text-light-on-surface-variant">
          Checking consultant access...
        </div>
      ) : !user ? (
        /* Unauthenticated Admin Sign-in Gate */
        <div className="max-w-lg mx-auto w-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 md:p-8 flex flex-col gap-4 my-6">
          <h2 className="font-headline text-2xl font-bold text-light-on-surface">
            Consultant Sign-In Required
          </h2>
          <p className="font-body text-sm leading-[22px] text-light-on-surface-variant">
            Customer names and phone numbers submitted through the Trip Planner are private. Sign in with your authorized Google account ({PRIMARY_ADMIN_EMAIL}) to view, update, and reply to inquiries on WhatsApp.
          </p>

          {authError && (
            <p className="text-xs font-medium text-light-error" role="alert">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors font-body text-sm font-semibold cursor-pointer"
          >
            <span className="material-symbols-outlined text-base" aria-hidden="true">
              login
            </span>
            <span>Sign in with Google</span>
          </button>
        </div>
      ) : !isAdmin ? (
        /* Signed in as Unauthorized User */
        <div className="max-w-lg mx-auto w-full bg-light-surface-container-lowest border border-light-outline-variant rounded p-6 md:p-8 flex flex-col gap-4 my-6">
          <h2 className="font-headline text-xl font-bold text-light-on-surface">
            Access Restricted
          </h2>
          <p className="font-body text-sm text-light-on-surface-variant">
            Signed in as <strong className="text-light-on-surface">{user.email}</strong>. Only authorized Thefit Holiday consultants can view saved customer inquiries.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="min-h-[44px] inline-flex items-center justify-center px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold cursor-pointer self-start"
          >
            Switch Account
          </button>
        </div>
      ) : (
        /* Authorized Admin Dashboard */
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-light-on-surface-variant">
            <span>Signed in as {user.email}</span>
            <span>Live sync enabled · Showing latest 100 queries</span>
          </div>

          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant">
                Total Inquiries
              </span>
              <span className="font-mono text-2xl font-semibold text-light-on-surface tabular-nums">
                {stats.total}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant">
                New Leads
              </span>
              <span className="font-mono text-2xl font-semibold text-light-secondary tabular-nums">
                {stats.newCount}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant">
                Confirmed Trips
              </span>
              <span className="font-mono text-2xl font-semibold text-light-primary tabular-nums">
                {stats.confirmedCount}
              </span>
            </div>
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 flex flex-col gap-1">
              <span className="text-xs font-medium text-light-on-surface-variant">
                Active Pipeline
              </span>
              <span className="font-mono text-2xl font-semibold text-light-primary tabular-nums">
                {formatINR(stats.pipelineValue)}
              </span>
            </div>
          </div>

          {/* Filter Tabs & Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter inquiries by status"
              className="flex items-center gap-2 overflow-x-auto pb-1"
            >
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="w-full md:w-72">
              <label htmlFor="inquiry-search" className="sr-only">
                Search inquiries
              </label>
              <input
                id="inquiry-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, phone, ref, destination..."
                className="min-h-[44px] w-full px-3.5 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary"
              />
            </div>
          </div>

          {listError && (
            <div
              role="alert"
              className="bg-light-surface-container-low border border-light-error rounded p-4 text-sm text-light-error"
            >
              {listError}
            </div>
          )}

          {/* Inquiries List */}
          {loadingList ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center text-sm text-light-on-surface-variant">
              Loading saved trip inquiries...
            </div>
          ) : filteredInquiries.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-10 text-center flex flex-col items-center gap-3">
              <p className="font-headline text-lg font-semibold text-light-on-surface">
                {inquiries.length === 0
                  ? 'No trip inquiries yet'
                  : 'No inquiries match your filter'}
              </p>
              <p className="font-body text-sm text-light-on-surface-variant max-w-md">
                {inquiries.length === 0
                  ? 'Whenever a visitor submits the Trip Planner form, their complete query will appear here automatically.'
                  : 'Try clearing the search query or switching to All Queries.'}
              </p>
              {inquiries.length === 0 ? (
                <button
                  type="button"
                  onClick={onOpenPlanner}
                  className="min-h-[44px] px-4 py-2 rounded bg-light-primary text-light-on-primary text-sm font-semibold cursor-pointer"
                >
                  Create a Test Query
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('all');
                    setSearchQuery('');
                  }}
                  className="min-h-[44px] px-4 py-2 rounded border border-light-outline-variant text-sm font-medium text-light-primary cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {filteredInquiries.map((inq) => {
                const draftNote = noteDrafts[inq.id] ?? inq.notes;
                const isNoteDirty = draftNote.trim() !== inq.notes.trim();
                const ownerForwardText = buildFormattedQueryText({
                  inquiryRef: inq.inquiryRef,
                  packageTitle: inq.packageTitle,
                  duration: inq.duration,
                  tierName: inq.tierName,
                  unitPrice: inq.unitPrice,
                  boardingCity: inq.boardingCity,
                  travelers: inq.travelers,
                  preferredBatch: inq.preferredBatch,
                  fullName: inq.fullName,
                  phone: inq.phone,
                  estimatedTotal: inq.estimatedTotal,
                });

                return (
                  <article
                    key={inq.id}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded p-4 md:p-5 flex flex-col gap-4"
                  >
                    {/* Header Row: Metadata + Status + Total */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-light-on-surface-variant">
                          <span className="font-mono font-semibold text-light-secondary tabular-nums">
                            {inq.inquiryRef}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatInquiryDate(inq)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize font-medium text-light-on-surface">
                            Status: {inq.status}
                          </span>
                        </div>
                        <h2 className="font-headline text-lg font-semibold text-light-on-surface">
                          {inq.fullName}{' '}
                          <span className="font-mono text-sm font-medium text-light-on-surface-variant tabular-nums">
                            ({inq.phone})
                          </span>
                        </h2>
                        <p className="font-body text-sm text-light-on-surface-variant">
                          {inq.packageTitle} ({inq.duration}) · {inq.tierName} · {inq.travelers}{' '}
                          {inq.travelers === 1 ? 'traveler' : 'travelers'} · From {inq.boardingCity}{' '}
                          · {inq.preferredBatch}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-baseline sm:items-end justify-between gap-1 shrink-0">
                        <span className="text-xs text-light-on-surface-variant">
                          Estimated Total
                        </span>
                        <span className="font-mono text-xl font-semibold text-light-primary tabular-nums">
                          {formatINR(inq.estimatedTotal)}
                        </span>
                      </div>
                    </div>

                    {/* Consultant Notes & Status Update */}
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-light-outline-variant">
                      <div className="md:col-span-3 flex flex-col gap-1">
                        <label
                          htmlFor={`status-${inq.id}`}
                          className="text-xs font-medium text-light-on-surface-variant"
                        >
                          Lead Status
                        </label>
                        <select
                          id={`status-${inq.id}`}
                          value={inq.status}
                          disabled={savingId === inq.id}
                          onChange={(e) =>
                            handleStatusChange(inq.id, e.target.value as InquiryStatus)
                          }
                          className="min-h-[44px] w-full px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-9 flex flex-col gap-1">
                        <label
                          htmlFor={`notes-${inq.id}`}
                          className="text-xs font-medium text-light-on-surface-variant"
                        >
                          Consultant Notes
                        </label>
                        <div className="flex gap-2">
                          <input
                            id={`notes-${inq.id}`}
                            type="text"
                            maxLength={INQUIRY_CONSTRAINTS.notesMax}
                            value={draftNote}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [inq.id]: e.target.value,
                              }))
                            }
                            placeholder="Add train berth status, advance paid, or follow-up reminder..."
                            className="min-h-[44px] flex-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-sm text-light-on-surface placeholder:text-light-outline focus:outline-none focus:border-light-primary"
                          />
                          <button
                            type="button"
                            disabled={!isNoteDirty || savingId === inq.id}
                            onClick={() => handleSaveNote(inq)}
                            className="min-h-[44px] px-4 py-2 rounded bg-light-surface-container-low border border-light-outline-variant text-sm font-medium text-light-primary hover:bg-light-surface-container disabled:opacity-50 whitespace-nowrap cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Action Row: WhatsApp Reply, Share Summary, Copy, Delete */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-light-outline-variant">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={buildCustomerFollowUpWhatsAppUrl(inq)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => handleMarkShared(inq)}
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors text-xs sm:text-sm font-semibold whitespace-nowrap"
                        >
                          <span className="material-symbols-outlined text-base" aria-hidden="true">
                            chat
                          </span>
                          <span>Reply on WhatsApp</span>
                        </a>

                        <a
                          href={buildOwnerWhatsAppShareUrl(ownerForwardText)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant hover:bg-light-surface-container-low transition-colors text-xs sm:text-sm font-medium whitespace-nowrap"
                        >
                          <span>Share Query via WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => handleCopyQuery(inq)}
                          className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container-low transition-colors text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer"
                        >
                          <span>{copiedId === inq.id ? 'Copied' : 'Copy Query'}</span>
                        </button>
                      </div>

                      {confirmDeleteId === inq.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingId === inq.id}
                            onClick={() => handleDelete(inq.id)}
                            className="min-h-[44px] px-3.5 py-2 rounded bg-light-error text-light-on-error text-xs sm:text-sm font-semibold cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[44px] px-3 py-2 rounded border border-light-outline-variant text-xs sm:text-sm text-light-on-surface-variant cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(inq.id)}
                          className="min-h-[44px] px-3 py-2 rounded text-xs sm:text-sm font-medium text-light-on-surface-variant hover:text-light-error hover:bg-light-surface-container-low cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}

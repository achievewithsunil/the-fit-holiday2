import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import {
  BoardingCity,
  CONSULTANT_NAME,
  formatINR,
  PackageTier,
  WHATSAPP_BASE_URL,
} from '../data/packages';
import { db, handleFirestoreError, OperationType, PRIMARY_ADMIN_EMAIL } from './firebase';

export type InquiryStatus = 'new' | 'contacted' | 'confirmed' | 'archived';

export interface TripInquiryRecord {
  id: string;
  inquiryRef: string;
  packageId: 'manali' | 'ujjain' | 'kashmir' | 'goa';
  packageTitle: string;
  duration: string;
  tierId: PackageTier['id'];
  tierName: string;
  boardingCity: BoardingCity;
  travelers: number;
  preferredBatch: string;
  fullName: string;
  phone: string;
  unitPrice: number;
  estimatedTotal: number;
  status: InquiryStatus;
  notes: string;
  whatsappShared: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface CreateInquiryInput {
  packageId: 'manali' | 'ujjain' | 'kashmir' | 'goa';
  packageTitle: string;
  duration: string;
  tierId: PackageTier['id'];
  tierName: string;
  boardingCity: BoardingCity;
  travelers: number;
  preferredBatch: string;
  fullName: string;
  phone: string;
  unitPrice: number;
}

// Validation constants synchronized verbatim with firebase-blueprint.json & firestore.rules
export const INQUIRY_CONSTRAINTS = {
  inquiryRefPattern: /^TFH-[A-Z0-9]{4,12}$/,
  phonePattern: /^[0-9]{10,15}$/,
  fullNameMin: 2,
  fullNameMax: 80,
  preferredBatchMin: 2,
  preferredBatchMax: 60,
  notesMax: 500,
  travelersMin: 1,
  travelersMax: 25,
};

export function generateInquiryRef(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `TFH-${suffix}`;
}

export function buildFormattedQueryText(data: {
  inquiryRef: string;
  packageTitle: string;
  duration: string;
  tierName: string;
  unitPrice: number;
  boardingCity: BoardingCity;
  travelers: number;
  preferredBatch: string;
  fullName: string;
  phone: string;
  estimatedTotal: number;
}): string {
  return [
    `Hi ${CONSULTANT_NAME}, here is my Thefit Holiday trip summary query:`,
    `Ref: ${data.inquiryRef}`,
    `Package: ${data.packageTitle} (${data.duration})`,
    `Travel Tier: ${data.tierName} (${formatINR(data.unitPrice)}/person)`,
    `Boarding City: ${data.boardingCity}`,
    `Travelers: ${data.travelers}`,
    `Preferred Batch: ${data.preferredBatch}`,
    `Name: ${data.fullName}`,
    `Phone: ${data.phone}`,
    `Estimated Total: ${formatINR(data.estimatedTotal)}`,
  ].join('\n');
}

export function buildOwnerWhatsAppShareUrl(queryText: string): string {
  return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(queryText)}`;
}

export function buildCustomerFollowUpWhatsAppUrl(inquiry: TripInquiryRecord): string {
  const digits = inquiry.phone.replace(/\D/g, '');
  const phoneWithCountry = digits.length === 10 ? `91${digits}` : digits;
  const replyText = [
    `Hi ${inquiry.fullName}, this is ${CONSULTANT_NAME} from Thefit Holiday regarding your trip query (${inquiry.inquiryRef}).`,
    `Package: ${inquiry.packageTitle} (${inquiry.duration})`,
    `Tier: ${inquiry.tierName} · ${inquiry.travelers} ${inquiry.travelers === 1 ? 'traveler' : 'travelers'} from ${inquiry.boardingCity}`,
    `Batch: ${inquiry.preferredBatch} · Estimate: ${formatINR(inquiry.estimatedTotal)}`,
    `Let me know if you'd like me to hold train seats for your group.`,
  ].join('\n');
  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(replyText)}`;
}

export async function createTripInquiry(
  input: CreateInquiryInput
): Promise<{ id: string; inquiryRef: string; estimatedTotal: number; phone: string; fullName: string }> {
  const sanitizedName = input.fullName.trim().slice(0, INQUIRY_CONSTRAINTS.fullNameMax);
  const sanitizedPhone = input.phone.replace(/\D/g, '').slice(0, 15);
  const sanitizedBatch = input.preferredBatch.trim().slice(0, INQUIRY_CONSTRAINTS.preferredBatchMax);
  const sanitizedTravelers = Math.min(
    INQUIRY_CONSTRAINTS.travelersMax,
    Math.max(INQUIRY_CONSTRAINTS.travelersMin, Math.round(input.travelers))
  );
  const unitPrice = Math.round(input.unitPrice);
  const estimatedTotal = unitPrice * sanitizedTravelers;

  if (sanitizedName.length < INQUIRY_CONSTRAINTS.fullNameMin) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!INQUIRY_CONSTRAINTS.phonePattern.test(sanitizedPhone)) {
    throw new Error('Please enter a valid 10 to 15 digit mobile number.');
  }

  const inquiryRef = generateInquiryRef();
  const docId = `inq_${Date.now()}_${inquiryRef.slice(4).toLowerCase()}`;
  const path = `inquiries/${docId}`;

  const payload = {
    inquiryRef,
    packageId: input.packageId,
    packageTitle: input.packageTitle.trim().slice(0, 80),
    duration: input.duration.trim().slice(0, 24),
    tierId: input.tierId,
    tierName: input.tierName.trim().slice(0, 60),
    boardingCity: input.boardingCity,
    travelers: sanitizedTravelers,
    preferredBatch: sanitizedBatch,
    fullName: sanitizedName,
    phone: sanitizedPhone,
    unitPrice,
    estimatedTotal,
    status: 'new' as const,
    notes: '',
    whatsappShared: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'inquiries', docId), payload);
    return {
      id: docId,
      inquiryRef,
      estimatedTotal,
      phone: sanitizedPhone,
      fullName: sanitizedName,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function checkIsAdminUser(uid: string, email: string | null, emailVerified: boolean): Promise<boolean> {
  if (!emailVerified) return false;
  if (email?.toLowerCase() === PRIMARY_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export function subscribeToInquiries(
  onData: (items: TripInquiryRecord[]) => void,
  onError: (err: Error) => void
): Unsubscribe {
  const path = 'inquiries';
  const q = query(
    collection(db, path),
    orderBy('createdAt', 'desc'),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const records: TripInquiryRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          inquiryRef: String(d.inquiryRef ?? ''),
          packageId: d.packageId ?? 'manali',
          packageTitle: String(d.packageTitle ?? ''),
          duration: String(d.duration ?? ''),
          tierId: d.tierId ?? 'sleeper',
          tierName: String(d.tierName ?? ''),
          boardingCity: d.boardingCity ?? 'Ambikapur',
          travelers: Number(d.travelers ?? 1),
          preferredBatch: String(d.preferredBatch ?? ''),
          fullName: String(d.fullName ?? ''),
          phone: String(d.phone ?? ''),
          unitPrice: Number(d.unitPrice ?? 0),
          estimatedTotal: Number(d.estimatedTotal ?? 0),
          status: (d.status as InquiryStatus) ?? 'new',
          notes: String(d.notes ?? ''),
          whatsappShared: Boolean(d.whatsappShared),
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt : null,
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt : null,
        };
      });
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function updateInquiryFollowUp(
  inquiryId: string,
  updates: Partial<{ status: InquiryStatus; notes: string; whatsappShared: boolean }>
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  const sanitizedUpdates: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.status !== undefined) {
    sanitizedUpdates.status = updates.status;
  }
  if (updates.notes !== undefined) {
    sanitizedUpdates.notes = updates.notes.trim().slice(0, INQUIRY_CONSTRAINTS.notesMax);
  }
  if (updates.whatsappShared !== undefined) {
    sanitizedUpdates.whatsappShared = Boolean(updates.whatsappShared);
  }

  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), sanitizedUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTripInquiry(inquiryId: string): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await deleteDoc(doc(db, 'inquiries', inquiryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

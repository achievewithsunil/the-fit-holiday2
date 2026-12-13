/**
 * Security Rules Verification Suite (Phase 0 TDD Specification)
 * Documents and verifies all 12 Dirty Dozen adversarial payloads against firestore.rules.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'ALLOW' | 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SECURITY_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated PII get on /inquiries',
    operation: 'get',
    path: '/inquiries/inq_valid_01',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Authenticated non-admin list scrape on /inquiries',
    operation: 'list',
    path: '/inquiries',
    auth: { uid: 'user_random_1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email spoofing attack with email_verified=false',
    operation: 'list',
    path: '/inquiries',
    auth: { uid: 'spoof_1', email: 'skujur044@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection on create',
    operation: 'create',
    path: '/inquiries/inq_shadow_01',
    auth: null,
    payload: {
      inquiryRef: 'TFH-AB12CD',
      packageId: 'manali',
      packageTitle: 'Ambikapur to Manali',
      duration: '6N / 7D',
      tierId: 'sleeper',
      tierName: 'Sleeper Class',
      boardingCity: 'Ambikapur',
      travelers: 2,
      preferredBatch: '12 Jan – 18 Jan 2027',
      fullName: 'Priya Sharma',
      phone: '9876543210',
      unitPrice: 7989,
      estimatedTotal: 15978,
      status: 'new',
      notes: '',
      whatsappShared: false,
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Status escalation on create (status=confirmed)',
    operation: 'create',
    path: '/inquiries/inq_status_01',
    auth: null,
    payload: { status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Forged client timestamp on create',
    operation: 'create',
    path: '/inquiries/inq_time_01',
    auth: null,
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'ID poisoning with invalid characters',
    operation: 'create',
    path: '/inquiries/bad$id!payload',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Price arithmetic tampering (estimatedTotal != unitPrice * travelers)',
    operation: 'create',
    path: '/inquiries/inq_price_01',
    auth: null,
    payload: { unitPrice: 7989, travelers: 4, estimatedTotal: 1 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Oversized string payload (Denial of Wallet)',
    operation: 'create',
    path: '/inquiries/inq_size_01',
    auth: null,
    payload: { fullName: 'A'.repeat(500) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Invalid phone number format',
    operation: 'create',
    path: '/inquiries/inq_phone_01',
    auth: null,
    payload: { phone: 'not-a-phone' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Immutable customer phone mutation on update',
    operation: 'update',
    path: '/inquiries/inq_valid_01',
    auth: { uid: 'admin_1', email: 'skujur044@gmail.com', email_verified: true },
    payload: { phone: '0000000000' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Non-admin self-assignment in /admins collection',
    operation: 'create',
    path: '/admins/attacker_uid',
    auth: { uid: 'attacker_uid', email: 'attacker@example.com', email_verified: true },
    payload: { email: 'attacker@example.com', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
];

# Thefit Holiday — Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants & Relationship Mapping
- **Master Source of Truth**:
  - `/admins/{adminUid}` plus bootstrapped verified primary admin (`skujur044@gmail.com` with `email_verified == true`) is the sole authority for reading, updating, and deleting customer inquiries.
  - `/inquiries/{inquiryId}` contains customer PII (`fullName`, `phone`). Customers (including unauthenticated website visitors) may **create** a new inquiry document only if every field passes strict type, size, enum, regex, arithmetic (`estimatedTotal == unitPrice * travelers`), initial status (`status == 'new'`), empty internal notes (`notes == ''`), and server timestamp (`createdAt == request.time && updatedAt == request.time`) invariants.
  - Non-admin users can **never** `get`, `list`, `update`, or `delete` any `/inquiries/{inquiryId}` document.
  - Only the bootstrapped primary admin can manage `/admins/{adminUid}`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated PII Read (`get`)**: Anonymous user attempts `get(/inquiries/inq_001)` -> DENIED.
2. **Authenticated Non-Admin PII Scrape (`list`)**: Signed-in non-admin user (`other@example.com`, `email_verified: true`) attempts `list(/inquiries)` -> DENIED.
3. **Email Spoofing Attack**: Signed-in user with `email: 'skujur044@gmail.com'` and `email_verified: false` attempts `list(/inquiries)` -> DENIED.
4. **Shadow Field Injection on Create**: Visitor submits valid inquiry plus ghost field `{ isAdmin: true }` -> DENIED via `keys().hasOnly(...)`.
5. **Status Escalation on Create**: Visitor submits inquiry with `status: 'confirmed'` instead of `'new'` -> DENIED.
6. **Client Timestamp Forgery on Create**: Visitor submits inquiry with backdated `createdAt` instead of `request.time` -> DENIED.
7. **ID Poisoning on Create**: Visitor creates document at `/inquiries/bad$id!with/symbols_or_200_chars...` -> DENIED via `isValidId(inquiryId)`.
8. **Arithmetic / Price Tampering**: Visitor submits `unitPrice: 7989`, `travelers: 4`, `estimatedTotal: 1` -> DENIED via `estimatedTotal == unitPrice * travelers`.
9. **Resource Exhaustion / Oversized String**: Visitor submits `fullName` with 5000 characters -> DENIED via `.size() <= 80`.
10. **Invalid Phone Format**: Visitor submits `phone: 'abc-not-a-phone'` -> DENIED via regex `^[0-9]{10,15}$`.
11. **Immutable Field Mutation on Update**: Admin attempts to modify `phone` or `createdAt` during an update -> DENIED via `affectedKeys().hasOnly(['status', 'notes', 'whatsappShared', 'updatedAt'])` and immutable checks.
12. **Privilege Escalation on `/admins`**: Non-admin signed-in user attempts to create `/admins/{theirUid}` with `{ role: 'admin' }` -> DENIED.

## 3. Red Team Audit Matrix
- **Shadow Update Test**: Blocked by `data.keys().hasAll(...) && data.keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update.
- **Email Spoofing Test**: Blocked by requiring `request.auth.token.email_verified == true` inside `isPrimaryAdmin()` and `isAdmin()`.
- **PII Blanket Test**: Blocked — `get` and `list` on `/inquiries` strictly require `isAdmin()`.
- **Query Trust Test**: Blocked — `allow list` on `/inquiries` strictly enforces `isAdmin()` without delegating filtering to the client.
- **Value Poisoning Test**: Blocked — `isValidInquiry(incoming())` wraps the entire `allow update` block.

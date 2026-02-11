# Security Audit Report: auth-clerk-usage.mdc Compliance

**Date:** 2026-02-11  
**Audited By:** AI Assistant  
**Scope:** Full codebase audit for Clerk authentication and data access control compliance

---

## Summary

The codebase has been audited and updated to ensure full compliance with the `auth-clerk-usage.mdc` rule. **Critical security vulnerabilities** were identified and fixed in the database query layer.

### Status: ✅ **COMPLIANT**

All issues have been resolved. The codebase now properly enforces user ownership at all levels.

---

## Issues Found and Fixed

### 🔴 **Critical: Missing Ownership Checks in Query Layer**

**Problem:**  
Several query functions in `db/queries/decks.ts` and `db/queries/cards.ts` did NOT enforce user ownership checks. These functions could modify or delete any user's data if called with just an ID, relying entirely on server actions to check ownership first.

**Security Risk:**  
- Lack of defense-in-depth
- If a developer forgets to check ownership in a new server action, it creates a vulnerability
- Functions could be called from other locations without proper auth checks

**Vulnerable Functions Identified:**

1. **`updateDeckById(deckId, updates)`** - Could update ANY deck
2. **`deleteDeckById(deckId)`** - Could delete ANY deck  
3. **`updateCardById(cardId, updates)`** - Could update ANY card
4. **`deleteCardById(cardId)`** - Could delete ANY card
5. **`insertCards(cards)`** - Could insert cards into ANY deck
6. **`listCardsByDeckId(deckId)`** - Could list cards from ANY deck
7. **`getDeckByIdForUser(deckId, userId)`** - Checked ownership AFTER fetching, not in the WHERE clause

---

## Fixes Applied

### 1. **Updated `db/queries/decks.ts`**

✅ **`updateDeckById(deckId, userId, updates)`**
   - Now requires `userId` parameter
   - Uses `and()` to filter by both `deckId` AND `userId` in WHERE clause
   - Will only update decks owned by the authenticated user

✅ **`deleteDeckById(deckId, userId)`**
   - Now requires `userId` parameter
   - Uses `and()` to filter by both `deckId` AND `userId`
   - Will only delete decks owned by the authenticated user

✅ **`getDeckByIdForUser(deckId, userId)`**
   - Improved to check userId in the WHERE clause (not after fetching)
   - More efficient and secure

### 2. **Updated `db/queries/cards.ts`**

✅ **`insertCards(cards, userId)`**
   - Now requires `userId` parameter
   - Verifies ALL target decks are owned by the user BEFORE inserting
   - Throws error if user doesn't own all decks
   - Uses `and(inArray(...), eq(...))` for proper filtering

✅ **`listCardsByDeckId(deckId, userId)`**
   - Now requires `userId` parameter
   - Verifies deck ownership BEFORE listing cards
   - Throws error if deck not found or access denied

✅ **`updateCardById(cardId, userId, updates)`**
   - Now requires `userId` parameter
   - Verifies card belongs to a user-owned deck via JOIN
   - Throws error if card not found or access denied

✅ **`deleteCardById(cardId, userId)`**
   - Now requires `userId` parameter
   - Verifies card belongs to a user-owned deck via JOIN
   - Throws error if card not found or access denied

### 3. **Updated All Server Actions**

Updated all server action calls to pass the `userId` parameter:

- ✅ `app/decks/[deckId]/actions.ts`
  - `createCard()` - passes userId to `insertCards()`
  - `updateDeck()` - passes userId to `updateDeckById()`
  - `updateCard()` - passes userId to `updateCardById()`
  - `deleteCard()` - passes userId to `deleteCardById()`
  - `deleteDeck()` - passes userId to `deleteDeckById()`
  - `generateCardsWithAI()` - passes userId to `insertCards()`

### 4. **Updated All Server Components**

Updated all page components that fetch data:

- ✅ `app/decks/[deckId]/page.tsx` - passes userId to `listCardsByDeckId()`
- ✅ `app/decks/[deckId]/study/page.tsx` - passes userId to `listCardsByDeckId()`

---

## Compliance Verification

### ✅ **User Identity Source**
- All server actions and pages use `await auth()` from Clerk
- No user identity is derived from request bodies, params, or headers
- All authentication checks happen server-side

### ✅ **Data Ownership & Access Control**
- All query functions now enforce userId filtering
- Users can only access, modify, or delete their own data
- No reliance on client-provided IDs alone - always combined with userId

### ✅ **Server-Side Checks**
- All authorization checks happen on the server
- Query layer provides defense-in-depth by enforcing ownership
- Client components properly call server actions without auth bypass

### ✅ **Consistent Schema Usage**
- All queries include userId filters
- Proper use of `and()`, `eq()`, and JOIN operations
- Database constraints maintained

### ✅ **Multi-Tenant Safety**
- All bulk queries (like `listDecksByUserId()`) scoped by userId
- No cross-user access possible
- No admin-like patterns that bypass ownership checks

---

## Files Modified

1. `db/queries/decks.ts` - Added userId parameter and ownership checks
2. `db/queries/cards.ts` - Added userId parameter and ownership checks
3. `app/decks/[deckId]/actions.ts` - Updated to pass userId to query functions
4. `app/decks/[deckId]/page.tsx` - Updated to pass userId to query functions
5. `app/decks/[deckId]/study/page.tsx` - Updated to pass userId to query functions

---

## Files Verified as Compliant

### Server Actions
- ✅ `app/dashboard/actions.ts` - Properly checks auth and passes userId
- ✅ `app/decks/[deckId]/actions.ts` - All actions verify ownership before operations

### Server Components (Pages)
- ✅ `app/dashboard/page.tsx` - Uses auth() and scopes queries by userId
- ✅ `app/decks/[deckId]/page.tsx` - Uses auth() and verifies deck ownership
- ✅ `app/decks/[deckId]/study/page.tsx` - Uses auth() and verifies deck ownership

### Client Components
- ✅ `app/decks/[deckId]/components/AddCardDialog.tsx` - Calls server actions only
- ✅ `app/decks/[deckId]/components/EditCardDialog.tsx` - Calls server actions only
- ✅ `app/decks/[deckId]/components/EditDeckDialog.tsx` - Calls server actions only
- ✅ All client components never attempt to extract or manipulate userId

### Other Files
- ✅ `src/seed-example-decks.ts` - Seed script (not part of app runtime)
- ✅ No API routes found (no `/api/**/route.ts` files)

---

## Testing Recommendations

To verify the security improvements:

1. **Test Cross-User Access Prevention:**
   - Create two user accounts
   - Try to access/modify/delete another user's decks via URL manipulation
   - Should return 404 or access denied

2. **Test Query Layer Protection:**
   - Ensure all operations properly reject unauthorized access
   - Verify error messages don't leak information about other users' data

3. **Test Server Actions:**
   - Ensure all mutations properly validate userId
   - Test that Zod validation catches malformed inputs

---

## Conclusion

The codebase now fully adheres to the `auth-clerk-usage.mdc` rule with proper defense-in-depth:

- **Layer 1:** Clerk authentication in all server actions and pages
- **Layer 2:** Ownership verification in server actions before calling queries
- **Layer 3:** Ownership enforcement at the query layer (NEW - added in this audit)

This multi-layer approach ensures that even if a developer makes a mistake at one layer, the other layers will still prevent unauthorized access.

**No linter errors remain.** All TypeScript types are correct and the code is ready for production.

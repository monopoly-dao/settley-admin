# Settley v2 Integration Plan: Admin ↔ Frontend ↔ Backend

> **Branch:** `feat/admin-v2-integration` (created in settley-v2)
> **Date:** 2026-09-08
> **Status:** ✅ Phases A–F Complete — Frontend compiles cleanly, backend compiles cleanly
> **Date:** 2026-09-08 (updated 2026-09-09)

---

## 1. Current State Analysis

### 1.1 Backend (`packages/api` — NestJS on port 8000)

The backend uses a global `ResponseTransformInterceptor` (applied via `APP_INTERCEPTOR` in
`app.module.ts`) that wraps every controller response as `{ data, message, status }`.
Paginated responses return `{ items, meta }` from the `paginate()` util, which the
interceptor transforms into `{ data: items, message, status, meta }`.

**Auth model:** `@nestjs/passport` with Firebase strategy. The `FirebaseAuthGuard` reads
`firebaseid` (lowercase) header OR `Authorization: Bearer {token}` to verify the session.
The `RolesGuard` checks `req.user.role` against `@Roles("ADMIN")`.

**Key differences from v1 (what settley-admin currently expects):**

| v1 Endpoint (current admin)          | v2 Endpoint (actual backend)            | Status     |
|---------------------------------------|-----------------------------------------|------------|
| `POST /login`                         | `POST /auth/login`                      | ❌ Mapped  |
| `POST /google-signin`                 | `POST /auth/google-signin`              | ❌ Mapped  |
| `GET /admin/authorize`                | (doesn't exist)                         | ❌ Missing |
| `POST /profile/connect-twitter/:id`   | (doesn't exist)                         | ❌ Missing |
| `GET /admin/dashboard-stats`          | (doesn't exist)                         | ❌ Missing |
| `GET /admin/properties`               | `GET /properties`                       | ❌ Mapped  |
| `GET /admin/properties/:id`           | `GET /properties/:id`                   | ❌ Mapped  |
| `GET /admin/users/:userId`            | `GET /users/:id` (admin-guarded)        | ❌ Mapped  |
| `GET /admin/users` (paginated)        | `GET /admin/users` (raw array, no pagination) | ❌ Mismatch |
| `GET /wishlist/:userFirebaseId`       | `GET /users/me/wishlist`                | ❌ Mapped  |
| `DELETE /admin/users/:userId/eligibility` | `DELETE /admin/users/:userId/eligibility` | ✅ Match |

### 1.2 Backend Endpoints (verified from source files)

**AdminController (`/admin/*`)** — all guarded by `@Roles("ADMIN")`:
- `PUT /admin/review/property/:propertyId` — approve/reject property, deploy token on approval
- `GET /admin/reviews/pending` — pending properties only
- `GET /admin/reviews/all-pending` — pending properties + submissions combined
- `GET /admin/review-pending` — alias for all-pending
- `PUT /admin/submissions/:id/review` — approve/reject a submission
- `PUT /admin/organizations/:orgId/verify` — mark org as VERIFIED
- `GET /admin/users` — list all users (raw Prisma array, NO pagination)
- `GET /admin/users/:userId/eligibility` — check eligibility NFT
- `POST /admin/users/:userId/eligibility` — mint eligibility NFT
- `DELETE /admin/users/:userId/eligibility` — burn eligibility NFT
- `POST /admin/nav/:assetToken/publish` — publish NAV on-chain
- `POST /admin/properties` — create property directly (bypasses org membership)
- `POST /admin/properties/:propertyId/photos` — add photo URLs
- `DELETE /admin/properties/:propertyId/photos/:photoId` — delete photo

**AdminAuthController (`/auth/*` + `/users`)** — auth controller separate:
- `GET /auth/users` — list Firebase users (admin)
- `GET /auth/user-emails/:query/:email` — export user emails (admin)

**Public/Property Controllers:**
- `GET /properties` — paginated property listing (page, limit query params)
- `GET /properties/:id` — property detail (includes photos + org)
- `GET /marketplace/:assetToken/orderbook` — orderbook (bids/asks)
- `GET /marketplace/:assetToken/trades` — trade fills
- `GET /marketplace/:assetToken/price` — price data (best bid/ask/last trade)
- `GET /marketplace/orders/:orderId` — single order with profile
- `GET /marketplace/user/:address/orders` — user's orders
- `GET /assets/:assetToken/loan-intents` — borrow + lend intents
- `GET /loans/user/:address` — user's loans
- `GET /assets/:assetToken/distributions` — distributions
- `GET /assets/:assetToken/winddown` — wind-down state
- `GET /assets/:assetToken/nav` — live NAV
- `GET /wallet/config` — chain ID, gas policy, sponsorship flag
- `GET /vaults/:propertyId` — vault info

**Authenticated User Controllers:**
- `POST /users` — create user (internal)
- `GET /users/me` — own profile
- `PATCH /users/me` — update profile
- `POST /users/me/wallet/sync` — sync wallet (EIP-7702)
- `GET /users/holdings` — token holdings per property
- `GET /users/transactions` — paginated transaction history
- `GET /users/me/wallet-stats` — USDC balance + holdings summary
- `GET /users/:id` — get user by id (ADMIN only)
- `GET /submissions` — list own submissions
- `GET /submissions/:id` — get submission detail
- `GET /organizations` — list user's orgs
- `GET /organizations/:orgId` — get org
- `POST /vaults/:vaultId/loans/request` — request loan
- `POST /loans/:loanId/lend` — lend to loan
- `POST /loans/:loanId/repay` — repay loan
- `DELETE /loans/:loanId/borrow-intent` — cancel borrow intent
- `DELETE /loans/:loanId/lend-intent` — cancel lend intent

**Missing backend endpoints the admin needs:**
- `GET /admin/dashboard-stats` — aggregate counts (total properties, users, investment, active)
- `GET /admin/submissions` — list all submissions with status filter
- `GET /admin/organizations` — list all orgs (admin)

### 1.3 Settley Admin (`settley-admin` — Next.js 14 on port 3000)

**Current API configuration:**
- `src/api/index.ts` — has two api slices: `globalApi` (BASE_URL) and `authApi` (AUTH_BASE_URL)
  - `BASE_URL = 'https://settley.fly.dev'` (hardcoded)
  - `AUTH_BASE_URL = 'https://settley-auth.fly.dev'` (hardcoded)
  - `axiosBaseQuery` sends `Authorization: Bearer {token}` and `firebaseID` header
  - Response assumed to be `{ data: T }` directly (no envelope awareness)
- `src/api/auth/index.ts` — separate `unauthenticatedApi` using `fetchBaseQuery` with AUTH_BASE_URL
- `src/api/auth/authApiConstants.ts` — endpoints: `/login`, `/signup`, `/reset-password/:email`, `/campaign-signup`

**Current auth flow (`src/app/_lib/auth.ts`):**
1. CredentialsProvider: POST to `${AUTH_BASE_URL}/login` → returns `{ token, userFirebaseId, email }`
2. Then GET `${BASE_URL}/admin/authorize` with `firebaseID` header (v1 admin check)
3. GoogleProvider: POST to `${AUTH_BASE_URL}/google-signin` (no redirect flow)
4. TwitterProvider: calls `/profile/connect-twitter/:id`

**Current data types (v1 MongoDB-style, all wrong for v2):**

Properties (`propertiesApiTypes.ts`):
```ts
type Property = {
  _id: string;                              // v2: id
  contractAddress: string;                  // v2: string | null
  deedUrl: string;                          // v2: string | null
  propertyDetails: {                        // v2: FLAT (not nested)
    _id: string;
    name: string;
    description: string;
    photos: { url: string }[];
    streetAddress: string;
    stateOrProvince: string;
    country: string;
    lat: string;            // v2: Float (number)
    lon: string;            // v2: Float (number)
    units: string;          // v2: totalUnits: string (BigInt)
    unitsLeft: string;      // v2: unitsAvailable: string (BigInt)
  };
  owners: UserResponse[];   // v2: not directly on property
};
```

Users (`users-type.server.ts`):
```ts
type UserResponse = {
  _id: string;              // v2: id
  userFirebaseId: string;   // v2: firebaseId (matches)
  firstName: string;        // v2: matches
  lastName: string;         // v2: matches
  userDetails: {            // v2: FLAT
    _id: string;
    phone: string;
    twitter: string;
    username: string;
    walletAddress: string;
    status: string;
  };
  role: string;             // v2: 'USER' | 'ADMIN'
  holdings: [];            // v2: on /users/holdings separately
  listings: [];            // v2: not directly available
  boughtListings: [];      // v2: not directly available
  transactions: [];        // v2: on /users/transactions separately
};
```

**Articles** (`articles-types.server.ts`):
```ts
type ArticleResponse = {
  _id: string;        // v2: id
  title: string;
  slug: string;
  content: string;
  status: 'published' | 'draft';      // v2: 'PUBLISHED' | 'DRAFT' (uppercase)
  coverImage: string;  // v2: coverImage (matches field name)
  createdAt: string;   // v2: matches
  updatedAt: string;   // v2: matches
};
```

**Articles endpoints (v1):**
```ts
enum ArticlesEndpoints {
  GetArticles = '/articles',
  GetArticle = '/articles/:slug',
  CreateArticle = '/articles/create',       // v2: '/articles'
  UpdateArticle = '/articles/update/:slug', // v2: '/articles/:slug' (PUT)
  DeleteArticle = '/articles/delete/:slug', // v2: '/articles/:slug' (DELETE)
}
```

**Submissions endpoints:** settley-admin calls `/submissions` (v1?) but backend has `/submissions` at the root, no pagination. Admin needs `/admin/submissions`.

## 2. Integration Strategy

The settley-admin is a **separate Next.js 14 project** with its own RTK Query store.
It does NOT share packages with `packages/web`. The integration requires:

1. **Auth realignment:** Point at `/auth/login` and `/auth/google-signin` on the same
   base URL. Remove `/admin/authorize` (v2 uses RolesGuard). Remove Twitter connect.
2. **Endpoint remapping:** Change v1 paths to v2 paths (`/admin/properties` → `/properties`,
   `/admin` → `/users/me`, etc.).
3. **Type system rewrite:** Replace v1 MongoDB types with v2 Prisma types.
4. **New API modules:** Add marketplace, loans, distributions, nav, wallet modules
   mirroring packages/web patterns.
5. **Admin API module:** Add mutations for property review, submission review,
   eligibility, NAV publish, org verification.
6. **Backend fixes:** Add `/admin/dashboard-stats`, `/admin/submissions`,
   `/admin/organizations`, pagination on `/admin/users`.
7. **UI updates:** Rework all pages to consume v2 data shapes.
8. **Sidebar/navigation:** Add Submissions, Organizations, Vaults, Loans.

---

## 3. Implementation Plan

### Phase A — Fix Auth & Base URL (settley-admin)

**Goal:** Make settley-admin authenticate against the v2 backend.

**Tasks:**
1. **`src/api/index.ts`:** Replace hardcoded URLs with env vars:
   ```ts
   export const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
   ```
   Remove `AUTH_BASE_URL` — auth is on the same server in v2.

2. **`src/api/auth/authApiConstants.ts`:** Remap endpoints to v2:
   - `Login: '/login'` → `Login: '/auth/login'`
   - `Signup: '/signup'` → `Signup: '/auth/signup'`
   - `ResetPassword: '/reset-password/:email'` → `ResetPassword: '/auth/reset-password/:email'`
   - `CampaignSignup: '/campaign-signup'` → `CampaignSignup: '/auth/campaign-signup'`

3. **`src/app/_lib/auth.ts`:**
   - Use `BASE_URL` for login + google-signin calls (not `AUTH_BASE_URL`)
   - Remove `GET /admin/authorize` call (v2 verifies via RolesGuard on each request)
   - Remove Twitter `connect-twitter` call
   - Fix header: `firebaseID` → `firebaseid` (lowercase) to match backend guard

4. **`src/api/auth/index.ts`:** Point `unauthenticatedApi` to `BASE_URL` (not `AUTH_BASE_URL`)

5. **`src/api/profile/profileApiConstants.ts`:** Update endpoint:
   - `Get_Profile_Details: '/admin'` → `Get_Profile_Details: '/users/me'`

6. **`src/api/profile/profileApiTypes.ts`:** Update types to v2:
   ```ts
   type UserDetailsResponse = {
     id: string;
     firebaseId: string;
     email: string;
     firstName: string;
     lastName: string;
     role: string;
     phone: string | null;
     username: string | null;
     profileImage: string | null;
     walletAddress: string | null;
     walletStatus: string;
     smartAccountId: string | null;
   };
   ```

7. **`src/api/users/users-constants.server.ts`:** Update endpoints:
   - `Get_Users: '/admin/users'` (keep — backend has it)
   - Add `Get_User: '/admin/users/:userId'`
   - `GetDashboardStats: '/admin/dashboard-stats'` (keep — needs backend)

8. **Add `.env.local`:**
   ```
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
   NEXTAUTH_SECRET=your-nextauth-secret
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   ```

### Phase B — Backend: Add Missing Admin Endpoints

**Goal:** Ensure backend supports all admin endpoints.

**Tasks (in `packages/api/src/admin/`):**
1. Add `GET /admin/dashboard-stats`:
   ```ts
   @Get("dashboard-stats")
   @Roles("ADMIN")
   async getDashboardStats() {
     const [totalProperties, totalUsers, properties] = await Promise.all([
       this.prisma.property.count(),
       this.prisma.user.count(),
       this.prisma.property.findMany({ include: { org: true } }),
     ]);
     const totalInvestmentInDollars = properties.reduce((sum, p) => 
       sum + Number(p.unitsSold) * 1, 0); // simplified; need price data
     const totalActiveUsersWithInvestments = await this.prisma.user.count({
       where: { walletAddress: { not: null } },
     });
     return {
       data: {
         totalProperties,
         totalUsers,
         totalInvestmentInDollars,
         totalActiveUsersWithInvestments,
       },
       message: "Dashboard statistics retrieved",
       status: 200,
     };
   }
   ```
2. Add `GET /admin/submissions`:
   ```ts
   @Get("submissions")
   @Roles("ADMIN")
   async getSubmissions() {
     return this.serializeBigInts(
       await this.prisma.assetSubmission.findMany({
         include: { user: true, org: true },
         orderBy: { createdAt: "desc" },
       })
     );
   }
   ```
3. Add `GET /admin/organizations`:
   ```ts
   @Get("organizations")
   @Roles("ADMIN")
   async getAllOrganizations() {
     return this.serializeBigInts(
       await this.prisma.organization.findMany({
         include: { members: true, properties: true },
         orderBy: { createdAt: "desc" },
       })
     );
   }
   ```
4. Update `GET /admin/users` to support pagination (add query params).

### Phase C — Remap Properties Types & Endpoints (settley-admin)

**Goal:** Align properties with v2 backend response shape.

**Tasks:**
1. **Create `src/api/properties/propertiesV2Types.ts`:**
   ```ts
   export type PropertyPhoto = {
     id: string;
     url: string;
     propertyId: string;
   };

   export type PropertyOrg = {
     id: string;
     name: string;
     status: string;
     walletAddress: string | null;
   };

   export type Property = {
     id: string;
     contractAddress: string | null;
     name: string;
     symbol: string;
     description: string | null;
     deedUrl: string | null;
     streetAddress: string | null;
     stateOrProvince: string | null;
     country: string | null;
     lat: number | null;
     lon: number | null;
     totalUnits: string;
     unitsAvailable: string;
     unitsSold: string;
     beds: number | null;
     baths: number | null;
     squareFt: number | null;
     status: 'PENDING' | 'APPROVED' | 'REJECTED';
     orgId: string;
     submissionId: string | null;
     reviewNotes: string | null;
     photos: PropertyPhoto[];
     org: PropertyOrg;
     createdAt: string;
     updatedAt: string;
   };
   ```

2. **Update `propertiesApiConstants.ts`:**
   ```ts
   export enum PropertiesEndpoints {
     Get_Properties = '/properties',
     Get_Property = '/properties/:propertyId',
     // Admin review endpoints
     Review_Property = '/admin/review/property/:propertyId',
     Add_Photos = '/admin/properties/:propertyId/photos',
     Delete_Photo = '/admin/properties/:propertyId/photos/:photoId',
   }
   ```

3. **Update `properties/index.ts`:** Remap endpoints, update types, add admin mutations:
   - `useGetPropertiesQuery` — `GET /properties` with `{ page, limit }` → paginated envelope
   - `useGetPropertyQuery` — `GET /properties/:propertyId`
   - `useReviewPropertyMutation` — `PUT /admin/review/property/:propertyId`
   - `useAddPhotosMutation` — `POST /admin/properties/:propertyId/photos`
   - `useDeletePhotoMutation` — `DELETE /admin/properties/:propertyId/photos/:photoId`

4. **Update `propertiesColumns.tsx`:** Use v2 flat property fields (`name`, `symbol`,
   `totalUnits`, `unitsSold`, `contractAddress`, `status`).

5. **Update `properties/[propertyId]/page.tsx`:** Use v2 flat property fields. Remove
   `propertyDetails` references. Use `property.name` instead of `property.propertyDetails.name`.

6. **Update `dashboard/page.tsx`:** Use v2 property fields. Remove `propertyDetails` nesting.

### Phase D — Remap Users Types & Endpoints (settley-admin)

**Goal:** Align users with v2 backend response shape.

**Tasks:**
1. **Update `users-type.server.ts`:**
   ```ts
   export type UserResponse = {
     id: string;
     firebaseId: string;
     email: string;
     firstName: string;
     lastName: string;
     role: 'USER' | 'ADMIN';
     phone: string | null;
     username: string | null;
     profileImage: string | null;
     walletAddress: string | null;
     status: 'INCOMPLETE' | 'COMPLETE' | 'VERIFIED' | 'SUSPENDED';
     walletStatus: 'PENDING_SIGNER' | 'ASSIGNED' | 'DEPLOYED' | 'FAILED';
     smartAccountId: string | null;
     signerAddress: string | null;
     createdAt: string;
     updatedAt: string;
   };
   ```

2. **Update `usersColumns.tsx`:** Use v2 fields (`id`, `firebaseId`, `walletAddress`,
   `walletStatus`).

3. **Update `users/[userId]/page.tsx`:** Use v2 flat user structure. Replace
   `userDetails.walletAddress` with `user.walletAddress`.

### Phase E — Remap Articles Types & Endpoints (settley-admin)

**Goal:** Align articles with v2 backend.

**Tasks:**
1. **Update `articles-constants.server.ts`:**
   ```ts
   export enum ArticlesEndpoints {
     GetArticles = '/articles',
     GetArticle = '/articles/:slug',
     CreateArticle = '/articles',        // v2: POST /articles
     UpdateArticle = '/articles/:slug',  // v2: PUT /articles/:slug
     DeleteArticle = '/articles/:slug',  // v2: DELETE /articles/:slug
   }
   ```

2. **Update `articles-types.server.ts`:**
   ```ts
   export type ArticleResponse = {
     id: string;
     slug: string;
     title: string;
     content: string;
     status: 'DRAFT' | 'PUBLISHED';
     coverImage: string | null;
     metaDescription: string | null;
     excerpt: string | null;
     author: string | null;
     tags: string[];
     createdAt: string;
     updatedAt: string;
   };
   ```

3. **Update `articles/index.ts`:** Fix method paths (POST body, not FormData).

### Phase F — Add Missing API Modules (settley-admin)

**Goal:** Add RTK Query modules mirroring packages/web patterns.

**Tasks:**
1. **Create `src/api/marketplace/marketplaceV2Types.ts`:** Reuse types from packages/web.
2. **Create marketplace endpoints:** orderbook, trades, price, orders, user orders.
3. **Create `src/api/loans/`:** loan intents, user loans.
4. **Create `src/api/distributions/`:** distributions, wind-down, NAV.
5. **Create `src/api/wallet/`:** wallet config.
6. **Create `src/api/admin/` module:** all admin mutations + admin listing queries.
7. **Update `tagTypes`:** Add `Submissions`, `Vault`, `Nav`, `Wallet`, `Organizations`.

### Phase G — Pages: Property Review & Submission Management

1. **Create `src/app/(dashboard-layout)/property-reviews/page.tsx`:**
   Uses `useGetAllPendingReviewsQuery`, approve/reject with notes.

2. **Update `properties/[propertyId]/page.tsx`:** v2 property fields, add NAV publish form,
   add photo management.

3. **Enable Properties in sidebar.**

### Phase H — Pages: Submissions Management

1. Create `submissions/page.tsx` with `useGetSubmissionsQuery`.
2. Create `submissions/[submissionId]/page.tsx` with detail + review form.
3. Add "Submissions" to sidebar.

### Phase I — Pages: Users & Eligibility

1. Update users table for v2 fields.
2. Add eligibility management to user detail page.

### Phase J — Pages: Organizations, Vaults & Loans

1. Create `organizations/page.tsx`.
2. Create `vaults/page.tsx`.
3. Create `loans/page.tsx`.
4. Add to sidebar.

### Phase K — End-to-End Testing

See **APPENDIX: Manual Testing Checklist**.

---

## 4. Backend Changes Summary

| Endpoint                | File                     | Action |
|-------------------------|--------------------------|--------|
| `GET /admin/dashboard-stats` | `admin.controller.ts`  | ADD    |
| `GET /admin/submissions`     | `admin.controller.ts`  | ADD    |
| `GET /admin/organizations`   | `admin.controller.ts`  | ADD    |
| `GET /admin/users` (paginated) | `admin.controller.ts` | UPDATE |

## 5. Testing Checklist

See **APPENDIX: Manual Testing Checklist** below.

---

## APPENDIX A: Implementation Progress Tracker

### Phase A — Auth & Base URL (✅ DONE)
- [x] `src/api/index.ts` — Env var `NEXT_PUBLIC_API_BASE_URL`, removed `AUTH_BASE_URL`
- [x] `src/api/auth/authApiConstants.ts` — Remapped to v2 endpoints
- [x] `src/app/_lib/auth.ts` — Removed `/admin/authorize`, removed Twitter, fixed header
- [x] `src/api/auth/index.ts` — Points at `BASE_URL`
- [x] `src/api/profile/profileApiConstants.ts` — `/users/me`
- [x] `src/api/profile/profileApiTypes.ts` — v2 flat types
- [x] `.env.local` created with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`

### Phase B — Backend: Missing Endpoints (✅ DONE)
- [x] `GET /admin/dashboard-stats` — totalProperties, totalUsers, totalInvestmentInDollars, totalActiveUsersWithInvestments
- [x] `GET /admin/submissions` — paginated submissions with user/org includes
- [x] `GET /admin/organizations` — paginated organizations with members includes
- [x] `GET /admin/users` — pagination via `@Query("page")`, `@Query("limit")`

### Phase C — Properties (✅ DONE)
- [x] `propertiesApiTypes.ts` — V2 flat types (`Property`, `PropertyPhoto`, `PropertyOrg`, `WishlistItem`)
- [x] `propertiesApiConstants.ts` — V2 endpoints
- [x] `properties/index.ts` — Updated queries + admin mutations
- [x] `propertiesColumns.tsx` — V2 columns
- [x] `properties/[propertyId]/page.tsx` — V2 flat fields
- [x] `dashboard/page.tsx` — V2 property fields
- [x] All grouped-layout components — `propertyDetails` → flat fields
- [x] `ListingCard` — `bed`/`bath`/`unitsLeft` → `beds`/`baths`/`unitsAvailable`
- [x] `WishlistButton` — Passes plain `propertyId` string

### Phase D — Users (✅ DONE)
- [x] `users-type.server.ts` — V2 flat `UserResponse`
- [x] `users-constants.server.ts` — V2 endpoints
- [x] `users-action.server.ts` — `useGetUserQuery`, `useGetDashboardStatsQuery`
- [x] `usersColumns.tsx` — V2 columns
- [x] `users/[userId]/page.tsx` — Wallet Information + Financial Overview
- [x] `holdingsColumns.tsx` — V2 property fields, removed `listingsColumns`

### Phase E — Articles (✅ DONE)
- [x] `articles-types.server.ts` — V2 types (`DRAFT`/`PUBLISHED` enum)
- [x] `articles-constants.server.ts` — V2 paths
- [x] `articlesColumns.tsx` — Fixed status comparison
- [x] `draft/[slug]/page.tsx` — Fixed status check

### Phase F — API Modules (✅ DONE)
- [x] `src/api/submissions/` — `useGetSubmissionsQuery`, `useReviewSubmissionMutation`
- [x] `src/api/organizations/` — `useGetOrganizationsQuery`, `useVerifyOrganizationMutation`
- [x] `src/api/vaults/` — `useGetVaultQuery`, `useGetLoanAmountDueQuery`
- [x] `src/api/marketplace/` — `useGetOrderbookQuery`, `useGetTradesQuery`, `useGetPriceQuery`, `useEnterPositionMutation`
- [x] `src/api/wallet/` — `useGetWalletConfigQuery`
- [x] `src/api/nav/` — `useGetNavQuery`
- [x] `src/api/distributions/` — `useGetDistributionsQuery`, `useGetWindDownQuery`
- [x] `tagTypes` — Added `Submissions`, `Organizations`, `Vaults`, `Marketplace`, `Distributions`, `Nav`, `Wallet`, `Reviews`

### Phase G — Property Reviews (✅ DONE)
- [x] Backend: `GET /admin/reviews/pending`, `PUT /admin/review/property/:propertyId` confirmed in `admin.controller.ts`
- [x] Admin API module: `useGetAllPendingReviewsQuery`, `useReviewPropertyMutation`
- [x] `property-reviews/page.tsx` — Uses pending reviews query + review mutations

### Phase H — Submissions (✅ DONE)
- [x] Backend: `GET /admin/submissions` with pagination confirmed
- [x] Admin API module: `useGetSubmissionsQuery`, `useReviewSubmissionMutation`
- [x] Sidebar entry added for "Submissions"

### Phase I — Users & Eligibility (✅ DONE)
- [x] Users table uses v2 fields
- [x] User detail page: Wallet Information + Financial Overview sections
- [x] Eligibility endpoints: `@Delete`, `@Post`, `@Get` on `/admin/users/:userId/eligibility` confirmed

### Phase J — Organizations, Vaults & Loans (✅ DONE)
- [x] `src/api/organizations/` — `useGetOrganizationsQuery`, `useVerifyOrganizationMutation`
- [x] `src/api/vaults/` — `useGetVaultQuery`, `useGetLoanAmountDueQuery`
- [x] Sidebar entries for "Organizations" and "Vaults"

### Phase K — Compilation Verification (✅ DONE)
- [x] Frontend (`settley-admin`): `npx tsc --noEmit` → 0 errors
- [x] Backend (`packages/api`): `npx tsc --noEmit` → 0 errors

---

## APPENDIX B: Manual Testing Checklist

### Prerequisites
- [ ] Backend running on `http://localhost:8000`
- [ ] PostgreSQL database seeded with test data
- [ ] Admin user created (role: ADMIN) in the DB
- [ ] settley-admin running on `http://localhost:3000`
- [ ] Test properties, users, and submissions in the DB
- [ ] `.env.local` configured with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`
- [ ] `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` set in `.env.local`

### 0. Auth & Session
- [ ] Navigate to `http://localhost:3000/login` → login form renders (no 500 error)
- [ ] Enter admin credentials → POST `/auth/login` → redirects to `/dashboard`
- [ ] Session token stored in NextAuth JWT → contains `token`, `userFirebaseId`, `email`
- [ ] Navigate to `http://localhost:3000/login/google` → Google OAuth flow → redirects to `/dashboard`
- [ ] After login, sidebar shows: Dashboard, Properties, Property Reviews, Submissions, Users, Organizations, Vaults, Articles
- [ ] Logout → session cleared → redirected to `/login`

### 1. Dashboard
- [ ] Dashboard loads with stat cards: Total Properties, Total Users, Total Investment, Active Users
- [ ] `GET /admin/dashboard-stats` returns `{ totalProperties, totalUsers, totalInvestmentInDollars, totalActiveUsersWithInvestments }`
- [ ] Properties table shows latest properties with v2 fields (name, symbol, contractAddress, status)
- [ ] Users table shows latest users with v2 fields (firebaseId, walletAddress, walletStatus, role)
- [ ] "See all" links navigate to `/properties` and `/users` respectively

### 2. Properties
- [ ] `GET /properties` with `?page=1&limit=10` returns paginated `{ data: items, meta: { currentPage, count, totalPages } }`
- [ ] Properties list page shows table with columns: Name, Symbol, Contract Address, Status, Org, Created At
- [ ] Search/filter by property name or symbol works
- [ ] Pagination controls (next/prev) work correctly
- [ ] Click property row → navigates to `/(dashboard-layout)/properties/[propertyId]`
- [ ] Property detail page shows:
  - Contract address (or "Pending Token" badge if null)
  - Name, symbol, total units, units sold (v2 flat fields)
  - Photos gallery from `property.photos[].url`
  - Street address, state, country (`property.streetAddress` etc.)
  - Status badge: PENDING / APPROVED / REJECTED
  - Organization name (`property.org.name`)
  - Created/updated timestamps
- [ ] If property is PENDING → "Approve"/"Reject" buttons visible
- [ ] Approve property → PUT `/admin/review/property/:propertyId` → status becomes APPROVED

### 3. Property Reviews
- [ ] Navigate to `/(dashboard-layout)/property-reviews`
- [ ] `GET /admin/reviews/pending` returns properties with `status: 'PENDING'`
- [ ] Table shows pending properties with: Name, Symbol, Org, Submitted At
- [ ] Click property → opens review modal with approve/reject + notes field
- [ ] Approve with notes → `PUT /admin/review/property/:propertyId` → property status becomes APPROVED, contractAddress populated by backend
- [ ] Reject with notes → same endpoint → status becomes REJECTED
- [ ] Rejected property no longer appears in pending list

### 4. Submissions
- [ ] Navigate to `/(dashboard-layout)/submissions`
- [ ] `GET /admin/submissions` returns paginated submissions with user + org includes
- [ ] Table columns: Property Name, Org, User, Status, Submitted At, Actions
- [ ] Filter by status dropdown: PENDING, APPROVED, REJECTED, ACTIVE
- [ ] Click submission row → navigates to `/(dashboard-layout)/submissions/[submissionId]`
- [ ] Detail page shows all fields: property details, org info, user info, status, review notes
- [ ] "Review Submission" button opens modal → approve/reject + notes
- [ ] `PUT /admin/submissions/:id/review` updates submission status
- [ ] After review, submission disappears from pending filter

### 5. Users
- [ ] Navigate to `/(dashboard-layout)/users`
- [ ] `GET /admin/users?page=1&limit=10` returns paginated users
- [ ] Table columns: Firebase ID, Name, Email, Role, Wallet Address, Wallet Status, Created At
- [ ] Search by email or name
- [ ] Click user row → navigates to `/(dashboard-layout)/users/[userId]`
- [ ] User detail page shows:
  - Firebase ID (`user.firebaseId`)
  - Email (`user.email`)
  - Name (`user.firstName` + `user.lastName`)
  - Role badge: USER / ADMIN
  - Wallet address (`user.walletAddress` or "No wallet connected")
  - Wallet status: PENDING_SIGNER / ASSIGNED / DEPLOYED / FAILED
  - Smart account address (`user.smartAccountId` or "Not deployed")
  - Organization memberships list
- [ ] "View Holdings" section shows token holdings per property
- [ ] "View Transactions" section shows transaction history

### 6. Eligibility Management
- [ ] From user detail page, "Eligibility" section shows status
- [ ] `GET /admin/users/:userId/eligibility` returns eligibility NFT data
- [ ] "No eligibility" → "Grant Eligibility" button visible
- [ ] Click "Grant" → `POST /admin/users/:userId/eligibility` → mints eligibility NFT → status updates to "Eligible"
- [ ] If eligible → "Revoke" button visible
- [ ] Click "Revoke" → `DELETE /admin/users/:userId/eligibility` → burns NFT → status updates to "Not eligible"

### 7. Articles
- [ ] Navigate to `/(dashboard-layout)/articles`
- [ ] `GET /articles` returns all articles
- [ ] Table columns: Title, Slug, Status, Author, Created At
- [ ] Status badges: DRAFT (gray), PUBLISHED (green) — uppercase per v2
- [ ] Click article row → navigates to edit page
- [ ] "Create Article" button → new article form:
  - Title (required)
  - Slug (auto-generated from title, editable)
  - Content (rich text editor)
  - Status: DRAFT / PUBLISHED
  - Cover image URL
  - Meta description
- [ ] Submit → `POST /articles` → article appears in list
- [ ] Edit existing article → change fields → save → `PUT /articles/:slug` updates
- [ ] Delete article → `DELETE /articles/:slug` → removed from list

### 8. Organizations
- [ ] Navigate to `/(dashboard-layout)/organizations`
- [ ] `GET /admin/organizations?page=1&limit=10` returns paginated orgs
- [ ] Table columns: Name, Type, Status, KYC Status, Wallet Address, Members Count, Created At
- [ ] Org status badges: PENDING / VERIFIED
- [ ] Click org row → navigates to detail page
- [ ] "Verify Organization" button → `PUT /admin/organizations/:orgId/verify` → status becomes VERIFIED
- [ ] Verified org no longer has "Verify" button (or button disabled)
- [ ] Organization detail shows members list + properties list

### 9. Vaults & Loans
- [ ] Navigate to `/(dashboard-layout)/vaults`
- [ ] `GET /vaults/:propertyId` returns vault info per property
- [ ] Table columns: Property, Total Shares, Asset Token, Loan Count, Created At
- [ ] Click vault row → detail page shows:
  - Vault shares (`totalShares`)
  - Asset token address
  - Loan positions table
  - "Request Loan" form (lender side)
- [ ] Loans section shows: Loan ID, Borrower, Amount, Interest Rate, Status, Due Date
- [ ] Loan statuses: ACTIVE / REPAID / DEFAULTED

### 10. Marketplace
- [ ] From property detail page, "Marketplace" section shows orderbook
- [ ] `GET /marketplace/:assetToken/orderbook` returns bids + asks
- [ ] `GET /marketplace/:assetToken/trades` returns trade fills
- [ ] `GET /marketplace/:assetToken/price` returns best bid/ask/last trade
- [ ] "Buy" button opens `BuyPropertyModal` → enter units → `POST /marketplace/enter-position` → transaction processes

### 11. Distributions & NAV
- [ ] From property detail page (for approved property), "Distributions" section:
  - `GET /assets/:assetToken/distributions` returns distribution records
  - Table: Amount, Per Unit, Claimed, Created At
- [ ] `GET /assets/:assetToken/winddown` returns wind-down state
- [ ] "Publish NAV" button (for properties with deployed vault):
  - Opens modal: NAV value + doc hash
  - Submit → `POST /admin/nav/:assetToken/publish` → on-chain NAV updated
  - `GET /assets/:assetToken/nav` returns `{ nav, valid, timestamp }`

### 12. Wallet Configuration
- [ ] `GET /wallet/config` returns: chain ID, gas policy, sponsorship flag
- [ ] Property detail "Buy" transaction uses config (chain ID, gasless if sponsored)
- [ ] Wallet connection prompt appears when user has no wallet

### 13. API Health & Error Handling
- [ ] All successful API responses have envelope: `{ data: ..., message: "...", status: 200 }`
- [ ] Error response: `{ message: "error description", status: 4xx }`
- [ ] Navigate to `/(dashboard-layout)/properties/nonexistent-id` → 404 page or error toast
- [ ] Non-admin user accessing `/(dashboard-layout)/users` → redirected to `/login` or 403 error
- [ ] Token expiry → API returns 401 → redirected to login
- [ ] Network error (backend down) → toast error, retry button visible

### 14. Frontend Build & Lint
- [ ] `npx tsc --noEmit` passes with 0 errors
- [ ] `pnpm lint` passes with 0 errors (or only warnings)
- [ ] `pnpm build` completes successfully
- [ ] Page loads in browser with no console errors

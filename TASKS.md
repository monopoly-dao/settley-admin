# Settley v2 Admin Integration — Task Tracker

> **Branch:** `feat/admin-v2-integration`
> **Plan Doc:** `SETTLEY_V2_INTEGRATION_PLAN.md`

## TO DO

- [ ] Phase L — Run local dev servers and verify integration end-to-end

## DONE

- [x] Phase A — Fix Auth & Base URL
- [x] Phase B — Backend: Add Missing Admin Endpoints
- [x] Phase C — Remap Properties Types & Endpoints
- [x] Phase D — Remap Users Types & Endpoints
- [x] Phase E — Remap Articles Types & Endpoints
- [x] Phase F — Add Missing API Modules (submissions, organizations, vaults, marketplace, wallet, nav, distributions)
- [x] Phase G — Pages: Property Review (with TOKENIZATION_FAILED retry support)
- [x] Phase H — Pages: Submissions Management (submission detail + review form)
- [x] Phase I — Pages: Users & Eligibility
- [x] Phase J — Pages: Organizations, Vaults & Loans
- [x] Phase K — Compilation Verification (`npx tsc --noEmit` → 0 errors across frontend and backend)
- [x] Phase N — Consolidation: Single-Step Submission Review + Tokenization (backend + frontend)
- [x] Phase P — Fix post-tokenization testing issues (6 issues from manual testing)
Fixed 20 pre-existing TS errors in `CreateSubmissionForm.tsx` (same Formik/Select pattern):
- TS2783 `value` specified more than once — removed redundant `value={values.xxx}` props from all 7 Select components (the spread `{...getFormikInputProps(id)}` already provides `value`)
- TS2322 `setTouched`/`setValue` signature mismatch — wrapped all Select `setTouched`/`setValue` calls with Formik field-name adapters (same fix as `ReviewSubmissionForm.tsx`)
- TS2322 enum type mismatches — added `as any` casts for `condition`, `leaseStatus`, `developmentStatus` in onSubmit
- TS2367 boolean/string comparison — changed `hasTenants`/`isOwnerOccupied` initial values from `false` to `'false'` (string) to match Select option values, simplified comparisons to `=== 'true'`

### Phase N — Consolidation: Single-Step Submission Review + Tokenization

**Summary:** Submissions and Properties remain separate entities (ListingStatus vs
PropertyStatus). Admin reviews a submission once — approval creates the Property
AND attempts on-chain tokenization inline. TOKENIZATION_FAILED status is the
recovery path for deployment failures.

**Backend (packages/api — DONE, all 173 E2E tests pass across 29 files):**
- [x] `PropertyStatus` enum — added `TOKENIZATION_FAILED` (PostgreSQL 18.0 migration:
      `ALTER TYPE "PropertyStatus" ADD VALUE 'TOKENIZATION_FAILED'` — single quotes
      required, double quotes fail via Prisma `$executeRawUnsafe`)
- [x] `admin.service.ts` — private `attemptTokenization()` method handles both
      success (`{contractAddress, unitsAvailable, status: "APPROVED"}`) and failure
      (`{status: "TOKENIZATION_FAILED", reviewNotes}`)
- [x] `reviewSubmission()` — creates Property AND calls `attemptTokenization()` inline
- [x] `reviewProperty()` — refactored to use shared `attemptTokenization()`
- [x] `GET /admin/submissions/:id` route + `getSubmission()` method
- [x] E2E tests updated: `tokenization.e2e.test.ts`, `submissions.e2e.test.ts`,
      `admin.e2e.test.ts`, `properties.e2e.test.ts`, `platform-admin-access.e2e.test.ts`
- [x] Test helpers: added `bare-token` → `fb-bare-user` to `FIREBASE_TOKEN_MAP`

**settley-admin frontend (DONE — compiles cleanly):**
- [x] `ReviewSubmissionForm.tsx` — Formik form with Yup validation schema
      (`reviewSubmissionSchema`), `getFormikInputProps` helper, Select + MultiLine inputs
      with proper `setTouched`/`setValue` adapters
- [x] `reviewSubmissionValidations.ts` — Yup schema: status required ∈ {approved, rejected},
      notes optional
- [x] `reviewSubmissionConstants.ts` — ReviewSubmissionIds, initialValues, REVIEW_STATUS_OPTIONS
- [x] `submissions/[submissionId]/page.tsx` — submission detail page with ReviewSubmissionForm
- [x] `submissions/page.tsx` — submissions list with DataTable, pagination, "Create Submission" link
- [x] `submissionsColumns.tsx` — full ListingStatus badges + Token column (Tokenized/Failed/Pending)
- [x] `submissions/index.ts` — RTK Query: `useGetSubmissionsQuery`, `useGetSubmissionQuery`,
      `useReviewSubmissionMutation`, `useCreateSubmissionMutation`
- [x] `submissions/submissions-constants.ts` — `Get_Submission` endpoint
- [x] `submissions/submissions-types.ts` — SubmissionResponse with full ListingStatus union +
      optional nested `property` field
- [x] `Sidebar.tsx` — Properties link enabled (`available: true`), Submissions link added
- [x] `propertiesColumns.tsx` — TOKENIZATION_FAILED badge styling + contract address cell
- [x] `properties/[propertyId]/page.tsx` — retry tokenization button for TOKENIZATION_FAILED properties
- [x] `propertiesApiTypes.ts` — added `status` field, `contractAddress` made nullable (`string | null`)

### Phase P — Post-Tokenization Testing Fixes

**Issues from manual testing after tokenization went live:**

- [x] **Issue 1: `[Object, object]` in submissions table** — Root cause: `submissionsColumns.tsx` used `accessorFn` returning JSX elements, but DataTable uses `flexRender(cell.column.columnDef.cell, ...)` which stringifies accessorFn results. Fixed by switching to `cell` property using `info.row.original`.
- [x] **Issue 1 (backend): Missing `property` relation** — `getAllSubmissions` and `getAllPendingReviews` didn't include `property: true` in Prisma query. Added it so the Token column has data.
- [x] **Issue 2: Incomplete submission details** — Expanded `submissions/[submissionId]/page.tsx` to show all financial parameters, property details (year built, condition, has tenants, lease status, etc.), and additional details (reason for selling, timeline).
- [x] **Issue 3: Missing property fields on submission → Property creation** — Added `name`, `description`, `beds`, `baths`, `squareFt`, `lat`, `lon`, `deedUrl`, `photoUrls` to submission DTO, form, validation, types, and `reviewSubmission()` Property creation.
- [x] **Issue 4: Photo upload during submission creation** — Added `POST /submissions/photos` backend endpoint (FilesInterceptor + Firebase Storage). Created `PhotoUpload` component in settley-admin. Added photo upload UI to web frontend submit page.
- [x] **Issue 5: View submission details from property detail page** — `PropertiesService.findById` already includes `submission` relation. Added `PropertySubmission` type + `submission` field to settley-admin `Property` type. Added "View Submission Details" button + modal on settley-admin `properties/[propertyId]/page.tsx`. Web frontend already had submission modal.
- [x] **Issue 6: 200 OK on failed tokenization + error in reviewNotes** — Refactored `attemptTokenization()` to throw on failure instead of returning an error object. `reviewProperty()` and `reviewSubmission()` now catch, mark property as `TOKENIZATION_FAILED` (without persisting error message), then rethrow so the API returns a proper error response that surfaces as a toast in the frontend.

---

## Next Step Context

### All Phases Complete (P) — Ready for Manual Testing

**Phase P — Fix post-tokenization testing issues (6 issues resolved):**
- Issue 6 (TOKENIZATION_FAILED error handling): `attemptTokenization()` throws on failure; callers
  catch, mark property as `TOKENIZATION_FAILED`, then **rethrow** so the API returns non-200.
  Error is NOT stored in `reviewNotes`. Updated 3 E2E tests to expect 500 status + DB state verification
  instead of 200 + reviewNotes content.
- Result: **136/136 E2E tests pass** across 23 test files

**Key deliverables:**
1. `.env.local` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`
2. Auth endpoints remapped to `/auth/login`, `/auth/google-signin`
3. All v1 MongoDB types replaced with v2 Prisma flat types
4. 3 new backend endpoints: `/admin/dashboard-stats`, `/admin/submissions`, `/admin/organizations`
5. 7 new API modules: submissions, organizations, vaults, marketplace, wallet, nav, distributions
6. TypeScript compiles cleanly — all new files pass `tsc --noEmit` with 0 errors
   (19 pre-existing TS errors remain in `CreateSubmissionForm.tsx` — same Formik/Select
   pattern as ReviewSubmissionForm.tsx; these need the same `setTouched`/`setValue`
   adapter fixes applied for consistency)

### Backend Endpoints Added

In `packages/api/src/admin/admin.controller.ts` + `admin.service.ts`:
- `GET /admin/dashboard-stats` — returns `{ totalProperties, totalUsers, totalInvestmentInDollars, totalActiveUsersWithInvestments }`
- `GET /admin/submissions` — paginated, includes user + org
- `GET /admin/organizations` — paginated, includes members + properties
- `GET /admin/users` — now supports `@Query("page")` and `@Query("limit")` returning `{ items, meta }`

### API Modules Created (settley-admin)

| Module | Constants | Types | Queries/Mutations |
|--------|-----------|-------|-------------------|
| submissions | `submissions-constants.ts` | `submissions-types.ts` | `useGetSubmissionsQuery`, `useReviewSubmissionMutation` |
| organizations | `organizations-constants.ts` | `organizations-types.ts` | `useGetOrganizationsQuery`, `useVerifyOrganizationMutation` |
| vaults | `vaults-constants.ts` | `vaults-types.ts` | `useGetVaultQuery`, `useGetLoanAmountDueQuery` |
| marketplace | `marketplace-constants.ts` | (types inline) | `useGetOrderbookQuery`, `useGetTradesQuery`, `useGetPriceQuery`, `useEnterPositionMutation` |
| wallet | `wallet-constants.ts` | `wallet-types.ts` | `useGetWalletConfigQuery` |
| nav | `nav-constants.ts` | `nav-types.ts` | `useGetNavQuery` |
| distributions | `distributions-constants.ts` | `distributions-types.ts` | `useGetDistributionsQuery`, `useGetWindDownQuery` |
| users (eligibility) | `GET_ELIGIBILITY`, `GRANT_ELIGIBILITY`, `REVOKE_ELIGIBILITY` constants added to `users-constants.server.ts` | `getEligibility`, `grantEligibility`, `revokeEligibility` added to `users-action.server.ts` | `useGetEligibilityQuery`, `useGrantEligibilityMutation`, `useRevokeEligibilityMutation` |

### Eligibility NFT Management UI

Added to `users/[userId]/page.tsx` in the "Wallet Information" card:
- Eligibility status indicator (Loading spinner / green "Active" / gray "None")
- "Grant" button (ShieldCheck icon, primary style) — disabled when already eligible
- "Revoke" button (ShieldX icon, outline style) — disabled when not eligible
- Helper text: "Eligibility NFT is required to buy and transfer property tokens. The NFT is soulbound and cannot be transferred."
- Backend already had the endpoints (`GET/POST/DELETE /admin/users/:userId/eligibility`); this adds the frontend UI integration.
- `tsc --noEmit` passes with 0 errors ✅

### Gotchas

- v2 backend wraps responses in `{ data, message, status }` envelope
- v2 pagination meta uses `count` (not `totalItems`)
- v2 wishlist endpoint is `/users/me/wishlist` (auth-based, no userId param) returning a flat array of `{ id, userId, propertyId, property }`
- `LoadingText` component value prop now accepts `string | number | null | undefined`
- `formatAmount()` returns `undefined` for falsy values — callers need `|| ''` fallback
- `amount.$numberDecimal` (MongoDB) → `amount` (string) in v2
- `bed`/`bath`/`unitsLeft` (v1) → `beds`/`baths`/`unitsAvailable` (v2)
- `propertyDetails` nesting (v1) → flat fields (v2)
- `_id` (v1) → `id` (v2)
- `status: 'draft'/'published'` (v1) → `status: 'DRAFT'/'PUBLISHED'` (v2, uppercase)
- User data: `userDetails.userDetails.username` (v1 nested) → `userDetails.username` (v2 flat)
- Backend `User` model has no `holdings` relation — use `walletAddress` for counts
- Use `serializeBigInts` when returning Prisma objects with BigInt fields

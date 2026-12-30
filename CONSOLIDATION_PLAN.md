# Consolidation Plan: Submissions → Properties

> **Status:** ✅ Implemented & Verified
> **Date:** 2026-09-17
> **Branch:** `feat/admin-v2-integration`

## Decision: Keep Submissions & Properties Separate

**Question:** Why track submissions separately from properties? Couldn't a single Property entity
with more status states suffice?

**Answer:** Submissions and Properties serve fundamentally different roles in the asset lifecycle:

| Concern | Submission (`AssetSubmission`) | Property (`Property`) |
|---|---|---|
| **Purpose** | Business deal data — what a user wants to tokenize | Blockchain data — the on-chain token |
| **Lifecycle** | User creates → Admin reviews → Approved/Rejected | Created on approval → Tokenized → Active |
| **Status Enum** | `ListingStatus` (PENDING, UNDER_REVIEW, APPROVED, REJECTED, ACTIVE, COMPLETED, CANCELLED) | `PropertyStatus` (PENDING, APPROVED, REJECTED, TOKENIZATION_FAILED) |
| **Who creates** | Any org member (user-submitted deal) | Admin only (created during review) |
| **Token data** | No contract address, no on-chain state | Has `contractAddress`, `unitsAvailable`, etc. |
| **Retry** | N/A — once approved, the property takes over | TOKENIZATION_FAILED → retry via PUT /admin/review/property/:id |

Consolidating would conflate two lifecycles: the *business approval* flow (who gets to tokenize
this deal?) with the *technical deployment* flow (was the contract deployed successfully?). Keeping
them separate allows an admin to review a submission, approve the business deal, and then handle
blockchain deployment failures independently via the property entity's `TOKENIZATION_FAILED` status.

## Architecture

### Single-Step Review Flow

There is **one** admin review action that does everything:

```
User creates submission → Admin approves → Property created + tokenized (inline) → APPROVED
                                       → Property created + tokenization fails → TOKENIZATION_FAILED
User creates submission → Admin rejects → Submission marked REJECTED (no property)
```

**Key principle:** No double review. Approving a submission is the single gate. If tokenization
fails, the property enters `TOKENIZATION_FAILED` (recoverable), not a blocked state.

### Shared Tokenization Logic

Both `reviewSubmission()` and `reviewProperty()` call the same private method:

```ts
// admin.service.ts
private async attemptTokenization(property: Property): Promise<TokenizationResult>
```

Returns:
- **Success:** `{ contractAddress, unitsAvailable, status: "APPROVED" }`
- **Failure:** `{ status: "TOKENIZATION_FAILED", reviewNotes: "..." }`

This avoids code duplication and ensures consistent behavior between the submission-review path
(creates property + tokenizes) and the property-review path (re-tokenizes a failed property).

### Recovery Path

When `TOKENIZATION_FAILED`:
1. Admin fixes the issue (e.g., sets `org.walletAddress` via `PATCH /organizations/:id`)
2. Admin retries via `PUT /admin/review/property/:id` with `{ status: "approved" }`
3. `reviewProperty()` calls `attemptTokenization()` again — if the org wallet is now set,
   the property transitions to `APPROVED` with a real `contractAddress`

## Files Changed

### Backend (`packages/api`)

| File | Change |
|---|---|
| `prisma/schema.prisma` | `TOKENIZATION_FAILED` added to `PropertyStatus` enum |
| `prisma/migrations/20260916000000_tokenization_failed_status/migration.sql` | Migration SQL |
| `src/admin/admin.service.ts` | `attemptTokenization()`, `reviewProperty()`, `reviewSubmission()`, `getSubmission()` |
| `src/admin/admin.controller.ts` | `GET /admin/submissions/:id` route |
| `src/properties/properties.controller.ts` | Removed standalone POST endpoints |
| `test/test-helpers.ts` | Added `bare-token` → `fb-bare-user` mapping |
| `test/e2e/tokenization.e2e.test.ts` | Updated for TOKENIZATION_FAILED behavior |
| `test/e2e/submissions.e2e.test.ts` | Updated for TOKENIZATION_FAILED behavior |
| `test/e2e/admin.e2e.test.ts` | Uses `/admin/properties` endpoint |
| `test/e2e/properties.e2e.test.ts` | Uses `/admin/properties` endpoint |
| `test/e2e/platform-admin-access.e2e.test.ts` | Uses `/admin/properties` endpoint |

### Frontend (`settley-admin`)

| File | Change |
|---|---|
| `src/api/submissions/index.ts` | RTK Query: `useGetSubmissionsQuery`, `useGetSubmissionQuery`, `useReviewSubmissionMutation`, `useCreateSubmissionMutation` |
| `src/api/submissions/submissions-constants.ts` | `Get_Submission` endpoint |
| `src/api/submissions/submissions-types.ts` | Full `ListingStatus` union, optional `property` field |
| `src/api/properties/propertiesApiTypes.ts` | Added `status` field, `contractAddress: string \| null` |
| `src/app/(dashboard-layout)/submissions/page.tsx` | Submissions list with DataTable |
| `src/app/(dashboard-layout)/submissions/[submissionId]/page.tsx` | Submission detail + review form |
| `src/app/(dashboard-layout)/submissions/[submissionId]/_components/ReviewSubmissionForm.tsx` | Formik + Yup review form |
| `src/app/(dashboard-layout)/submissions/[submissionId]/_utils/reviewSubmissionValidations.ts` | Yup schema |
| `src/app/(dashboard-layout)/submissions/[submissionId]/_utils/reviewSubmissionConstants.ts` | IDs, initialValues, options |
| `src/app/(dashboard-layout)/submissions/_utils/submissionsColumns.tsx` | ListingStatus badges + Token column |
| `src/app/(dashboard-layout)/properties/[propertyId]/page.tsx` | Retry tokenization button |
| `src/app/(dashboard-layout)/properties/_utils/propertiesColumns.tsx` | TOKENIZATION_FAILED badge |
| `src/app/(dashboard-layout)/_components/Sidebar.tsx` | Properties enabled, Submissions link |
| `src/app/(dashboard-layout)/submissions/create/_components/CreateSubmissionForm.tsx` | Fixed pre-existing TS errors |
| `src/app/(dashboard-layout)/submissions/create/_utils/createSubmissionConstants.ts` | Boolean field initial values as strings |

## Test Results

```
✅ 173 passed, 4 skipped, 0 failed (29 test files)
✅ npx tsc --noEmit → 0 errors (frontend + backend)
```

## PostgreSQL 18.0 Migration Gotcha

When adding an enum value via Prisma's `$executeRawUnsafe`, double-quoted identifiers fail:

```sql
-- ❌ Fails: syntax error at or near ""TOKENIZATION_FAILED""
ALTER TYPE "PropertyStatus" ADD VALUE "TOKENIZATION_FAILED";

-- ❌ Also fails on PG 18.0
ALTER TYPE "PropertyStatus" ADD VALUE TOKENIZATION_FAILED;

-- ✅ Works: single-quoted string literal
ALTER TYPE "PropertyStatus" ADD VALUE 'TOKENIZATION_FAILED';
```

Root cause: Prisma's `$executeRawUnsafe` double-quotes the identifier, producing invalid SQL.
Single-quoted string literals are interpreted as enum value names by PostgreSQL.

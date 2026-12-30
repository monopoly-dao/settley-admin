# Implementation Plan: Admin Submission Creation + Review Pages

## Overview

The user clarified the approach: instead of directly creating properties, the workflow should go through **submissions**. Both admin and user can create submissions; only admin can review them. Reviewing an approved submission **auto-creates a `Property` record** (via `reviewSubmission` in the service). Property review (tokenization) is a separate second-stage approval.

### Two-Stage Approval Flow (from `admin.service.ts`)

1. **Create + Review Submission** → admin creates a submission (`POST /submissions`), then reviews it (`PUT /admin/submissions/:id/review`). If approved, the service **auto-creates a `Property`** with `status: "PENDING"` and `contractAddress: null`.
2. **Tokenize Property** → on approval of the property review (`PUT /admin/review/property/:propertyId`), the on-chain `PropertyToken` is **deployed via `AssetDeploymentService`** and `unitsAvailable` is set.

---

## What's Already Done

| Endpoint / Hook | Location | Status |
|---|---|---|
| `POST /submissions` (create submission) | `submissions.controller.ts:20-24` | ✅ Backend written |
| `GET /admin/submissions` | `admin.controller.ts:101-112` | ✅ Backend written |
| `PUT /admin/submissions/:id/review` | `admin.controller.ts:59-71` | ✅ Backend written |
| `PUT /admin/review/property/:propertyId` | `admin.controller.ts:27-39` | ✅ Backend written |
| `useGetSubmissionsQuery` | `src/api/submissions/index.ts` | ✅ Hook exists |
| `useReviewSubmissionMutation` | `src/api/submissions/index.ts` | ✅ Hook exists |
| `useReviewPropertyMutation` | `src/api/properties/index.ts` | ✅ Hook exists, **unused** in `[propertyId]/page.tsx` |
| `useGetOrganizationsQuery` | `src/api/organizations/index.ts` | ✅ Hook exists |
| `useAddPhotosMutation` | `src/api/properties/index.ts` | ✅ Hook exists |
| `useDeletePhotoMutation` | `src/api/properties/index.ts` | ✅ Hook exists |

## What's Missing

| Gap | Location |
|---|---|
| `createSubmission` mutation (`POST /submissions`) | `src/api/submissions/index.ts` — **no hook yet** |
| Submissions listing page | `src/app/(dashboard-layout)/submissions/` — **doesn't exist** |
| Submission review page | `src/app/(dashboard-layout)/submissions/[submissionId]/` — **doesn't exist** |
| Property tokenization review | `[propertyId]/page.tsx` — hook imported but **not wired** |
| Submit button to create submissions | Sidebar / properties page — **doesn't exist** |

---

## Phase 1: API Layer — Add `createSubmission` Mutation

### 1.1 Add `Create_Submission` endpoint constant

**File:** `src/api/submissions/submissions-constants.ts`

```typescript
export enum SubmissionsEndpoints {
  Get_Submissions = '/admin/submissions',
  Create_Submission = '/submissions',                 // ← NEW (user/admin-facing)
  Review_Submission = '/admin/submissions/:submissionId/review',
}
```

### 1.2 Add `createSubmission` mutation + DTO type

**File:** `src/api/submissions/index.ts`

- Add `createSubmission: build.mutation<INetworkSuccessResponse<SubmissionResponse>, CreateSubmissionDto>`
- `invalidatesTags: ['Submissions']`
- Export `useCreateSubmissionMutation`

**File:** `src/api/submissions/submissions-types.ts`

```typescript
export type CreateSubmissionDto = {
  type: 'EQUITY_SALE' | 'FULL_SALE' | 'DEVELOPMENT' | 'DEBT_VAULT';
  propertyType: 'SINGLE_FAMILY' | 'MULTI_FAMILY' | 'APARTMENT' | 'CONDOMINIUM' | 'TOWNHOUSE' | 'MIXED_USE' | 'COMMERCIAL_RESIDENTIAL';
  askingPrice?: number;
  targetFundingAmount?: number;
  targetEquityPercent?: number;
  minInvestment?: number;
  maxInvestment?: number;
  currentValue?: number;
  mortgageBalance?: number;
  ownershipPercent?: number;
  yearBuilt?: number;
  condition?: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'NEEDS_RENOVATION';
  hasTenants?: boolean;
  tenantLeaseEnd?: string;
  leaseStatus?: 'LEASED_LONG_TERM' | 'LEASED_SHORT_TERM' | 'VACANT';
  occupants?: number;
  isOwnerOccupied?: boolean;
  developmentStatus?: 'PLANNING' | 'PRE_CONSTRUCTION' | 'UNDER_CONSTRUCTION' | 'COMPLETED';
  reasonForSelling?: string;
  timeline?: string;
  expectedCompletion?: string;
  streetAddress: string;
  city: string;
  stateOrProvince: string;
  country: string;
  postcode: string;
};
```

---

## Phase 2: Submissions Listing Page

### 2.1 Column Definitions

**File:** `src/app/(dashboard-layout)/submissions/_utils/submissionsColumns.tsx`

- Columns: ID, Type, Address, City, State, Status (badge), Created At, Actions (View)
- Status badge matches existing `StatusBadge` pattern

### 2.2 Page

**File:** `src/app/(dashboard-layout)/submissions/page.tsx`

- `useGetSubmissionsQuery` with pagination state
- `DataTable` with `submissionsColumns`
- "Create Submission" button → `/submissions/create`
- "View" link → `/submissions/[submissionId]`
- Page header: "Submissions"

---

## Phase 3: Create Submission Page

### 3.1 Constants

**File:** `src/app/(dashboard-layout)/submissions/create/_utils/createSubmissionConstants.ts`

- `CreateSubmissionIds` enum — field IDs matching DTO keys
- `createSubmissionInitialValues` object

### 3.2 Yup Validation Schema

**File:** `src/app/(dashboard-layout)/submissions/create/_utils/createSubmissionValidations.ts`

- `type`, `propertyType`, `streetAddress`, `city`, `stateOrProvince`, `country`, `postcode` → required
- Financial fields → optional numbers
- `ownershipPercent` → number, default 100

### 3.3 Form Component

**File:** `src/app/(dashboard-layout)/submissions/create/_components/CreateSubmissionForm.tsx`

- `useFormik` with constants + schema
- `useCreateSubmissionMutation` on submit
- Uses `<Input>`, `<MultiLine>`, `<Select>` from `@/components/input`
- Success → `toast.success()` + redirect to `/submissions`
- Error → `handleErrors(e)`

### 3.4 Page

**File:** `src/app/(dashboard-layout)/submissions/create/page.tsx`

- Renders `CreateSubmissionForm`
- Page header: "Create Submission"
- Cancel button → back to `/submissions`

---

## Phase 4: Submission Review Page

### 4.1 Constants

**File:** `src/app/(dashboard-layout)/submissions/[submissionId]/_utils/reviewSubmissionConstants.ts`

```typescript
export enum ReviewSubmissionIds {
  Status = 'status',
  Notes = 'notes',
}

export const reviewSubmissionInitialValues = {
  [ReviewSubmissionIds.Status]: 'approved',
  [ReviewSubmissionIds.Notes]: '',
};
```

### 4.2 Yup Validation

**File:** `src/app/(dashboard-layout)/submissions/[submissionId]/_utils/reviewSubmissionValidations.ts`

- `status` → required, oneOf `['approved', 'rejected']`
- `notes` → optional, string

### 4.3 Form Component

**File:** `src/app/(dashboard-layout)/submissions/[submissionId]/_components/ReviewSubmissionForm.tsx`

- `useFormik` with above constants + schema
- `useReviewSubmissionMutation` from `@/api/submissions`
- `useParams` to get `submissionId`
- `Select` for approve/reject choice
- `MultiLine` for notes
- On approve → service auto-creates a Property; success → toast + redirect to `/submissions`

### 4.4 Page

**File:** `src/app/(dashboard-layout)/submissions/[submissionId]/page.tsx`

- Fetches submission details (find from `useGetSubmissionsQuery` by id, or fetch directly)
- Displays submission summary (type, address, user, org, createdAt)
- If submission was approved and a property was created → show "View Property" link
- Renders `ReviewSubmissionForm`
- Page header: "Review Submission"

---

## Phase 5: Property Tokenization Review (Second-Stage Approval)

Wire the **already-imported but unused** `useReviewPropertyMutation` onto the property detail page.

### 5.1 Review Form Component

**File:** `src/app/(dashboard-layout)/properties/[propertyId]/_components/ReviewPropertyForm.tsx`

- `ReviewPropertyIds` enum (`Status`, `Notes`)
- Yup schema (status required, oneOf approved/rejected)
- `useReviewPropertyMutation` with `{ propertyId, status, notes }`
- `Select` for approve/reject
- `MultiLine` for notes
- On approve → deploys on-chain token; success → toast + `refetch()`

### 5.2 Extend Property Detail Page

**File:** `src/app/(dashboard-layout)/properties/[propertyId]/page.tsx`

- Add "Tokenization Review" section visible only when `property?.status === 'PENDING'` and `property?.contractAddress === null`
- Renders `ReviewPropertyForm`

---

## Phase 6: Sidebar Updates

**File:** `src/app/(dashboard-layout)/_components/Sidebar.tsx`

- `Properties` link: `available: true`
- Add sublink to `/properties` (listing already exists)
- Add new `Submissions` link: `available: true`, `href: '/submissions'`, icon `PiNotepadBold`

---

## Implementation Order

| Step | Task | Files |
|------|------|-------|
| 1 | Add `Create_Submission` endpoint + `createSubmission` mutation | `submissions-constants.ts`, `submissions/index.ts`, `submissions-types.ts` |
| 2 | Create submissions columns + listing page | `submissionsColumns.tsx`, `submissions/page.tsx` |
| 3 | Create submission constants + validation | `createSubmissionConstants.ts`, `createSubmissionValidations.ts` |
| 4 | Create submission form component | `CreateSubmissionForm.tsx` |
| 5 | Create submission page | `submissions/create/page.tsx` |
| 6 | Create review submission constants + validation | `reviewSubmissionConstants.ts`, `reviewSubmissionValidations.ts` |
| 7 | Create review submission form + page | `ReviewSubmissionForm.tsx`, `[submissionId]/page.tsx` |
| 8 | Create property review form | `properties/[propertyId]/_components/ReviewPropertyForm.tsx` |
| 9 | Wire review form into property detail page | `properties/[propertyId]/page.tsx` (edit) |
| 10 | Update sidebar links | `Sidebar.tsx` |

---

## Key Patterns to Follow

### Formik pattern (from `SignupForm.tsx` / `UpdateProfileForm.tsx`)
```typescript
const {
  getFieldProps,
  getFieldMeta,
  values,
  isValid,
  dirty,
  handleSubmit,
  setFieldTouched,
  setFieldValue,
} = useFormik({
  initialValues,
  onSubmit: async (values) => { /* ... */ },
  validationSchema,
  validateOnBlur: true,
  validateOnChange: true,
});

const getFormikInputProps = (id: keyof typeof values) => ({
  ...getFieldProps(id),
  ...getFieldMeta(id),
});
```

### Select usage (uses `setValue` + `setTouched` props)
```typescript
<Select
  id={CreateSubmissionIds.Type}
  label="Submission Type"
  required
  value={values.type}
  options={[
    { value: 'EQUITY_SALE', label: 'Equity Sale' },
    { value: 'FULL_SALE', label: 'Full Sale' },
    // ...
  ]}
  setValue={setFieldValue}
  setTouched={setFieldTouched}
  {...getFormikInputProps(CreateSubmissionIds.Type)}
/>
```

### API error handling
```typescript
try {
  await createSubmission(values).unwrap();
  toast.success('Submission created');
  router.push('/submissions');
} catch (e) {
  handleErrors(e);
}
```

### Submit button
```typescript
<Button type='submit' isLoading={isLoading} disabled={!isValid || !dirty}>
  Create Submission
</Button>
```

### Navigation flow after review
```
Submissions list → click "Review" → Review Submission page → approve → Property auto-created → redirect to submissions list
Property detail page (PENDING status) → Tokenization Review form → approve → token deployed → property APPROVED
```

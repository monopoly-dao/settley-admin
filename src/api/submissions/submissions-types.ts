export type SubmissionResponse = {
  id: string;
  userId: string;
  orgId: string;
  type: string;
  propertyType: string;
  streetAddress: string;
  city: string;
  stateOrProvince: string;
  country: string;
  postcode: string;
  status: 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  adminNotes: string | null;
  propertyId: string | null;
  createdAt: string;
  updatedAt: string;
  // Financial parameters
  askingPrice?: number;
  targetFundingAmount?: number;
  targetEquityPercent?: number;
  minInvestment?: number;
  maxInvestment?: number;
  currentValue?: number;
  mortgageBalance?: number;
  ownershipPercent?: number;
  // Property details
  yearBuilt?: number;
  condition?: string;
  hasTenants?: boolean;
  tenantLeaseEnd?: string;
  leaseStatus?: string;
  occupants?: number;
  isOwnerOccupied?: boolean;
  developmentStatus?: string;
  reasonForSelling?: string;
  timeline?: string;
  expectedCompletion?: string;
  name?: string;
  description?: string;
  beds?: number;
  baths?: number;
  squareFt?: number;
  lat?: number;
  lon?: number;
  deedUrl?: string;
  photoUrls?: string[];
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  };
  org: {
    id: string;
    name: string;
    status: string;
  };
  // Returned by reviewSubmission when a property was created;
  // null on the submissions listing endpoint.
  property?: {
    id: string;
    contractAddress: string | null;
    status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'TOKENIZATION_FAILED';
    name: string;
    symbol: string;
    reviewNotes: string | null;
  };
};

export type CreateSubmissionDto = {
  type: 'EQUITY_SALE' | 'FULL_SALE' | 'DEVELOPMENT' | 'DEBT_VAULT';
  propertyType:
    | 'SINGLE_FAMILY'
    | 'MULTI_FAMILY'
    | 'APARTMENT'
    | 'CONDOMINIUM'
    | 'TOWNHOUSE'
    | 'MIXED_USE'
    | 'COMMERCIAL_RESIDENTIAL';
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
  developmentStatus?:
    | 'PLANNING'
    | 'PRE_CONSTRUCTION'
    | 'UNDER_CONSTRUCTION'
    | 'COMPLETED';
  reasonForSelling?: string;
  timeline?: string;
  expectedCompletion?: string;
  // Property details
  name?: string;
  description?: string;
  beds?: number;
  baths?: number;
  squareFt?: number;
  lat?: number;
  lon?: number;
  deedUrl?: string;
  photoUrls?: string[];
  streetAddress: string;
  city: string;
  stateOrProvince: string;
  country: string;
  postcode: string;
};

export type ReviewSubmissionDto = {
  status: 'approved' | 'rejected';
  notes?: string;
};

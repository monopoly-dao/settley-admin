export type PropertyPhoto = {
  id: string;
  url: string;
  propertyId: string;
};

export type PropertyOrg = {
  id: string;
  name: string;
  type: string;
  jurisdiction: string | null;
  status: string;
  walletAddress: string | null;
};

export type PropertySubmission = {
  id: string;
  type: string;
  status: string;
  propertyType: string;
  streetAddress: string;
  city: string;
  stateOrProvince: string;
  country: string;
  postcode: string;
  askingPrice?: number;
  targetFundingAmount?: number;
  targetEquityPercent?: number;
  minInvestment?: number;
  maxInvestment?: number;
  currentValue?: number;
  mortgageBalance?: number;
  ownershipPercent?: number;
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
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
  org: {
    id: string;
    name: string;
    status: string;
  } | null;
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
  city: string | null;
  postcode: string | null;
  totalUnits: string;
  unitsAvailable: string;
  unitsSold: string;
  beds: number | null;
  baths: number | null;
  squareFt: number | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'TOKENIZATION_FAILED';
  orgId: string;
  submissionId: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
  photos: PropertyPhoto[];
  org: PropertyOrg;
  submission: PropertySubmission | null;
};

export type WishlistItem = {
  id: string;
  userId: string;
  propertyId: string;
  property: Property;
};

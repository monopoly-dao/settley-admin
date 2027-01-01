export type BullionPhoto = {
  id: string;
  url: string;
  propertyId: string;
};

export type BullionOrgSummary = {
  id: string;
  name: string;
  type: 'LLC' | 'C_CORP' | 'LTD' | 'OTHER' | string;
  jurisdiction: string | null;
  status: 'PENDING' | 'INCORPORATED' | 'VERIFIED' | 'SUSPENDED';
  kycStatus: string;
  walletAddress: string | null;
  createdAt: string;
};

export type BullionVaultSummary = {
  id: string;
  collateralToken: string;
  stablecoinToken: string;
  maxLtvRatio: number;
};

export type AdminBullionListing = {
  id: string;
  slug: string | null;
  assetClass: 'PRECIOUS_METALS' | 'REAL_ESTATE';
  contractAddress: string | null;
  name: string;
  description: string | null;
  symbol: string;
  deedUrl: string | null;
  metalType: string | null;
  weightOz: number | null;
  purity: string | null;
  refiner: string | null;
  serialNumber: string | null;
  custodian: string | null;
  vaultLocation: string | null;
  acquisitionDate: string | null;
  listingPrice: number | null;
  listingCurrency: string | null;
  totalUnits: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewNotes?: string | null;
  createdAt: string;
  updatedAt: string;
  orgId: string;
  org: BullionOrgSummary;
  photos: BullionPhoto[];
  vault?: BullionVaultSummary | null;
};

export type CreateBullionListingDto = {
  orgId: string;
  slug?: string;
  name: string;
  symbol: string;
  totalUnits: string;
  metalType?: 'SILVER' | 'GOLD' | string;
  weightOz?: number;
  purity?: string;
  refiner?: string;
  serialNumber?: string;
  custodian?: string;
  vaultLocation?: string;
  acquisitionDate?: string;
  listingPrice?: number;
  listingCurrency?: string;
  description?: string;
  deedUrl?: string;
  photoUrls?: string[];
};

export type SpotPriceResponse = {
  metal: 'SILVER' | 'GOLD';
  symbol: 'XAG' | 'XAU';
  pricePerOzUsd: number | null;
  pricePerGramUsd: number | null;
  updatedAt: string | null;
  source: string;
  stale: boolean;
};

export type SpotNavPublishResponse = {
  assetToken: string;
  txHash: string;
  listingId: string;
  slug: string | null;
  value: string;
  spotValueUsd: number;
  pricePerOzUsd: number;
  docHash: string;
};

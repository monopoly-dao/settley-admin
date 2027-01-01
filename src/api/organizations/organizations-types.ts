export type OrganizationResponse = {
  id: string;
  name: string;
  type: string;
  jurisdiction: string | null;
  stripeAtlasCompanyId: string | null;
  status: 'PENDING' | 'VERIFIED' | 'INCORPORATED' | 'SUSPENDED';
  kycStatus: string;
  walletAddress: string | null;
  createdAt: string;
  updatedAt: string;
  members?: {
    id: string;
    userId: string;
    role: string;
  }[];
};

export type CreateOrganizationDto = {
  name: string;
  type: 'LLC' | 'C_CORP' | 'LTD' | 'OTHER';
  jurisdiction?: string;
  walletAddress?: string;
  verified?: boolean;
};

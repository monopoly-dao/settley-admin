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
  externalWalletAddress?: string | null;
  activeWalletMode?: 'TURNKEY' | 'EXTERNAL';
  turnkeySubOrgId?: string | null;
  walletStatus: 'PENDING_SIGNER' | 'ASSIGNED' | 'DEPLOYED' | 'FAILED';
  smartAccountId: string | null;
  signerAddress: string | null;
  status: 'INCOMPLETE' | 'COMPLETE' | 'VERIFIED' | 'SUSPENDED';
  holdings: {
    property: {
      id: string;
      name: string;
      symbol: string;
      contractAddress: string | null;
    };
    units: string;
    id: string;
  }[];
  createdAt: string;
  updatedAt: string;
};

export type DashboardStatsResponse = {
  totalProperties: number;
  totalUsers: number;
  totalInvestmentInDollars: number;
  totalActiveUsersWithInvestments: number;
};

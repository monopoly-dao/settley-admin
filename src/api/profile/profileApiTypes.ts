export type UserDetailsResponse = {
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
  walletStatus: 'PENDING_SIGNER' | 'ASSIGNED' | 'DEPLOYED' | 'FAILED';
  smartAccountId: string | null;
  signerAddress: string | null;
  createdAt: string;
  updatedAt: string;
};

export type WalletStatsResponse = {
  walletBalance: number;
  totalProperties: number;
  totalValue: number;
};

export type UserAssetsResponse = {
  property: {
    id: string;
    name: string;
    symbol: string;
    contractAddress: string | null;
  };
  units: string;
  id: string;
};

export type TransactionResponse = {
  id: string;
  userFirebaseId: string;
  amount: string;
  property: {
    id: string;
    name: string;
    symbol: string;
  };
  type: 'bought' | 'sold';
  txHash: string;
  created_at: string;
};

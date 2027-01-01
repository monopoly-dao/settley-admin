export type CreateVaultDto = {
  propertyId: string;
  collateralToken: string;
  stablecoinToken: string;
  maxLtvRatio?: number;
};

export type VaultResponse = {
  id: string;
  propertyId: string;
  totalValue: string;
  borrowedAmount: string;
  availableLiquidity: string;
  apr: number;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export type LoanResponse = {
  id: string;
  vaultId: string;
  borrowerId: string;
  amount: string;
  interestRate: number;
  duration: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  lenderPositions: LendPosition[];
};

export type LendPosition = {
  id: string;
  loanId: string;
  lenderId: string;
  amountFunded: number;
  claimed: boolean;
  createdAt: string;
  updatedAt: string;
};

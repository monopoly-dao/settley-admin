export type DistributionResponse = {
  id: string;
  assetToken: string;
  amount: string;
  perUnit: string;
  claimed: boolean;
  createdAt: string;
};

export type WindDownResponse = {
  assetToken: string;
  totalClaimed: string;
  isComplete: boolean;
  createdAt: string;
};

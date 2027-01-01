export enum VaultsEndpoints {
  Create_Vault = '/vaults',
  Get_Vault = '/vaults/:propertyId',
  Request_Loan = '/vaults/:vaultId/loans/request',
  Get_Loan_Amount_Due = '/loans/:loanId/amount-due',
  Lend = '/loans/:loanId/lend',
  Repay = '/loans/:loanId/repay',
}

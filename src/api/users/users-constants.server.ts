export enum UsersEndpoints {
  Get_Users = '/admin/users',
  Get_User = '/admin/users/:userId',
  GetDashboardStats = '/admin/dashboard-stats',
  Mint_USDC = '/admin/users/:userId/mint-usdc',
  GET_ELIGIBILITY = '/admin/users/:userId/eligibility',
  GRANT_ELIGIBILITY = '/admin/users/:userId/eligibility',
  REVOKE_ELIGIBILITY = '/admin/users/:userId/eligibility',
}

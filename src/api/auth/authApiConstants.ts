export enum AuthEndpoints {
  Login = '/auth/login',
  Signup = '/auth/signup',
  ResetPassword = '/auth/reset-password/:email',
  CampaignSignup = '/auth/campaign-signup',
  GoogleSignin = '/auth/google-signin',
  // v2 auth controller exports user-email helpers as /auth/users and /auth/user-emails
  Get_User_Emails_Count = '/auth/user-emails/count/:email',
  Get_User_Emails_Csv = '/auth/user-emails/csv/:email',
}

import { VaultsEndpoints } from './vaults-constants';
import { VaultResponse, LoanResponse } from './vaults-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD, POST_METHOD } from '../../constants/appConstants';

const vaultsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getVault: build.query<
      INetworkSuccessResponse<VaultResponse>,
      { propertyId: string }
    >({
      query: ({ propertyId }) => ({
        url: VaultsEndpoints.Get_Vault.replace(':propertyId', propertyId),
        method: GET_METHOD,
      }),
      providesTags: ['Vaults'],
    }),

    getLoanAmountDue: build.query<
      INetworkSuccessResponse<{ amountDue: string }>,
      { loanId: string }
    >({
      query: ({ loanId }) => ({
        url: VaultsEndpoints.Get_Loan_Amount_Due.replace(':loanId', loanId),
        method: GET_METHOD,
      }),
      providesTags: ['Vaults'],
    }),
  }),
});

export const { useGetVaultQuery, useGetLoanAmountDueQuery } = vaultsApi;

export type { VaultResponse, LoanResponse };

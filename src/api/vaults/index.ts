import { VaultsEndpoints } from './vaults-constants';
import { CreateVaultDto, LoanResponse,VaultResponse } from './vaults-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD, POST_METHOD } from '../../constants/appConstants';

const vaultsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    createVault: build.mutation<
      INetworkSuccessResponse<{ id: string }>,
      CreateVaultDto
    >({
      query: (dto) => ({
        url: VaultsEndpoints.Create_Vault,
        method: POST_METHOD,
        data: dto,
      }),
      invalidatesTags: ['Vaults', 'Bullion'],
    }),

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

export const {
  useCreateVaultMutation,
  useGetVaultQuery,
  useGetLoanAmountDueQuery,
} = vaultsApi;

export type { CreateVaultDto, LoanResponse,VaultResponse };

import { WalletEndpoints } from './wallet-constants';
import { WalletConfigResponse } from './wallet-types';
import { globalApi } from '..';
import { INetworkSuccessResponse } from '../../@types/appTypes';
import { GET_METHOD } from '../../constants/appConstants';

const walletApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getWalletConfig: build.query<
      INetworkSuccessResponse<WalletConfigResponse>,
      void
    >({
      query: () => ({
        url: WalletEndpoints.Get_Wallet_Config,
        method: GET_METHOD,
      }),
      providesTags: ['WalletStats'],
    }),
  }),
});

export const { useGetWalletConfigQuery } = walletApi;

export type { WalletConfigResponse };

import { createApi } from '@reduxjs/toolkit/query/react';
// import { createApi } from '@reduxjs/toolkit/query';
import { BaseQueryFn } from '@reduxjs/toolkit/query/react';
import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { Session } from 'next-auth';
import { getSession, signOut } from 'next-auth/react';
import toast from 'react-hot-toast';

import { INetworkSuccessResponse } from '@/@types/appTypes';

import { AuthEndpoints } from './auth/authApiConstants';
import {
  AUTH_API_REDUCER_PATH,
  AXIOS_TIMEOUT_MSG,
  AXIOS_TIMEOUT_TIME,
  GLOBAL_API_REDUCER_PATH,
} from '../constants/appConstants';

export const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

// initialize an empty api service that we'll inject endpoints into later as needed
axios.defaults.timeout = AXIOS_TIMEOUT_TIME;
axios.defaults.timeoutErrorMessage = AXIOS_TIMEOUT_MSG;
axios.defaults.maxContentLength = Infinity;
axios.defaults.maxBodyLength = Infinity;

const axiosBaseQuery =
  (
    { baseUrl }: { baseUrl: string } = { baseUrl: '' }
  ): BaseQueryFn<
    {
      url: string;
      method: AxiosRequestConfig['method'];
      data?: AxiosRequestConfig['data'];
      body?: AxiosRequestConfig['data'];
      params?: AxiosRequestConfig['params'];
    },
    unknown,
    unknown
  > =>
  async (args, _api, _extraOptions) => {
    let session: Session | null = null;
    const { url, method, data, body, params } = args;

    try {
      session = await getSession();
      const token = session && session.token;
      // if (!session) {
      //   signOut();
      // }
      const result = await axios({
        url: url,
        method,
        data: data ?? body,
        params,
        baseURL: baseUrl,
        headers: {
          Authorization: `Bearer ${token}`,
          // firebaseid: session?.userFirebaseId,
        },
        timeout: AXIOS_TIMEOUT_TIME,
        timeoutErrorMessage: AXIOS_TIMEOUT_MSG,
      });

      return { data: result?.data ? result.data : null };
    } catch (axiosError) {
      const err = axiosError as AxiosError;

      if (
        err?.response?.data &&
        typeof err.response.data === 'object' &&
        err.response.data &&
        'statusCode' in err.response.data &&
        typeof err.response.data.statusCode === 'number' &&
        err?.response?.data?.statusCode === 401
      ) {
        toast.error('Session expired. Please login again');
        signOut();
      }

      if (
        err?.response?.data &&
        typeof err.response.data === 'object' &&
        err.response.data &&
        'message' in err.response.data &&
        typeof err.response.data.message === 'string' &&
        err?.response?.data?.message === 'Unauthorized request'
      ) {
        toast.error('Session expired. Please login again');
        signOut();
      }

      return {
        error: {
          status: (err as any).response?.data.statusCode,
          data: err.response?.data || err.message,
          message: (err as any).response?.data?.message || '',
        },
      };
    }
  };

export const globalApi = createApi({
  baseQuery: axiosBaseQuery({
    baseUrl: BASE_URL as string,
  }),
  reducerPath: GLOBAL_API_REDUCER_PATH,
  endpoints: () => ({}),
  tagTypes: [
    'Properties',
    'Wishlist',
    'Profile',
    'WalletStats',
    'Holdings',
    'Transactions',
    'DeedDetails',
    'CampaignPayments',
    'Users',
    'Dashboard',
    'Articles',
    'Applications',
    'Submissions',
    'Organizations',
    'Vaults',
    'Marketplace',
    'SellOrders',
    'Bullion',
    'SpotPrices',
  ],
});

export const authApi = createApi({
  baseQuery: axiosBaseQuery({
    baseUrl: BASE_URL as string,
  }),
  reducerPath: AUTH_API_REDUCER_PATH,
  endpoints: (build) => ({
    getUserEmailsCount: build.query<
      INetworkSuccessResponse<number>,
      { email: string }
    >({
      query: ({ email }) => ({
        url: AuthEndpoints.Get_User_Emails_Count.replace(':email', email),
        method: 'GET',
      }),
      providesTags: ['UserEmails'],
    }),

    getUserEmails: build.query<BlobPart, { email: string }>({
      query: ({ email }) => ({
        url: AuthEndpoints.Get_User_Emails_Csv.replace(':email', email),
        method: 'GET',
      }),
    }),
  }),
  tagTypes: ['UserEmails'],
});

export const {
  useGetUserEmailsCountQuery,
  useGetUserEmailsQuery,
  useLazyGetUserEmailsQuery,
} = authApi;

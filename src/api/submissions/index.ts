import { SubmissionsEndpoints } from './submissions-constants';
import {
  SubmissionResponse,
  ReviewSubmissionDto,
  CreateSubmissionDto,
} from './submissions-types';
import { globalApi } from '..';
import {
  INetworkSuccessResponse,
  PaginatedSuccessResponse,
} from '../../@types/appTypes';
import { GET_METHOD, POST_METHOD, PUT_METHOD } from '../../constants/appConstants';
import axios from 'axios';

const submissionsApi = globalApi.injectEndpoints({
  overrideExisting: true,
  endpoints: (build) => ({
    getSubmissions: build.query<
      PaginatedSuccessResponse<SubmissionResponse[]>,
      { page?: number; limit?: number }
    >({
      query: (payload) => ({
        url: SubmissionsEndpoints.Get_Submissions,
        method: GET_METHOD,
        params: payload,
      }),
      providesTags: ['Submissions'],
    }),

    getSubmission: build.query<
      INetworkSuccessResponse<SubmissionResponse>,
      string
    >({
      query: (id) => ({
        url: SubmissionsEndpoints.Get_Submission.replace(':submissionId', id),
        method: GET_METHOD,
      }),
      providesTags: (_, __, id) => [{ type: 'Submissions', id }],
    }),

    createSubmission: build.mutation<
      INetworkSuccessResponse<SubmissionResponse>,
      CreateSubmissionDto
    >({
      query: (payload) => ({
        url: SubmissionsEndpoints.Create_Submission,
        method: POST_METHOD,
        data: payload,
      }),
      invalidatesTags: ['Submissions'],
    }),

    reviewSubmission: build.mutation<
      INetworkSuccessResponse<SubmissionResponse>,
      { submissionId: string; data: ReviewSubmissionDto }
    >({
      query: ({ submissionId, data }) => ({
        url: SubmissionsEndpoints.Review_Submission.replace(
          ':submissionId',
          submissionId,
        ),
        method: PUT_METHOD,
        data,
      }),
      invalidatesTags: ['Submissions'],
    }),

    uploadSubmissionPhotos: build.mutation<
      INetworkSuccessResponse<{ photoUrls: string[] }>,
      FormData
    >({
      query: (formData) => ({
        url: SubmissionsEndpoints.Upload_Photos,
        method: POST_METHOD,
        data: formData,
      }),
    }),
  }),
});

export const {
  useGetSubmissionsQuery,
  useGetSubmissionQuery,
  useCreateSubmissionMutation,
  useReviewSubmissionMutation,
  useUploadSubmissionPhotosMutation,
} = submissionsApi;

export type { SubmissionResponse, ReviewSubmissionDto, CreateSubmissionDto };

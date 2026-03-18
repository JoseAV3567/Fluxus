import { apiSliceWithRefresh } from "../api/apiSlice";

export const StatusApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getStatusSelect: builder.query({
      query: (params) => ({
        url: "/status/select/",
        params,
      }),
    }),
    getStatus: builder.query({
      query: (params) => ({
        url: "/status/",
        params,
      }),
    }),
    getStatusById: builder.query({
      query: (id) => ({
        url: `/status/${id}/`,
      }),
    }),

    // -*- MUTATIONS -*-
    postStatus: builder.mutation({
      query: (body) => ({
        url: `/status/`,
        method: "POST",
        body,
      }),
    }),
    putStatus: builder.mutation({
      query: ({ id, data }) => ({
        url: `/status/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
  }),
});

export const monitoringApi = StatusApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetStatusSelectQuery,
  useGetStatusQuery,
  useGetStatusByIdQuery,
  useLazyGetStatusByIdQuery,
  usePostStatusMutation,
  usePutStatusMutation,
} = StatusApiSlice;

export default StatusApiSlice;
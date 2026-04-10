import { apiSliceWithRefresh } from "../api/apiSlice";

export const PositionApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getPositionSelect: builder.query({
      query: (params) => ({
        url: "/position/select/",
        params,
      }),
    }),
    getPosition: builder.query({
      query: (params) => ({
        url: "/position/",
        params,
      }),
    }),
    getPositionById: builder.query({
      query: (id) => ({
        url: `/position/${id}/`,
      }),
    }),

    // -*- MUTATIONS -*-
    postPosition: builder.mutation({
      query: (body) => ({
        url: `/position/`,
        method: "POST",
        body,
      }),
    }),
    putPosition: builder.mutation({
      query: ({ id, data }) => ({
        url: `/position/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
  }),
});

export const monitoringApi = PositionApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetPositionSelectQuery,
  useGetPositionQuery,
  useGetPositionByIdQuery,
  useLazyGetPositionByIdQuery,
  usePostPositionMutation,
  usePutPositionMutation,
} = PositionApiSlice;

export default PositionApiSlice;

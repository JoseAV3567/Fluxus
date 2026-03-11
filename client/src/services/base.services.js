import { apiSliceWithRefresh } from "../api/apiSlice";

export const StatusApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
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
  }),
});

export const monitoringApi = StatusApiSlice.endpoints;

// Exportamos los hooks generados por RTK Query (incluyendo el Lazy Query)
export const {
  useGetStatusSelectQuery,
  useGetStatusQuery,
  useLazyGetStatusByIdQuery,
} = StatusApiSlice;

export default StatusApiSlice;

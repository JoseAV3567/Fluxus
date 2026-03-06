import { apiSliceWithRefresh } from "../api/apiSlice";

export const StatusApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    getStatusSelect: builder.query({
      query: (params) => ({
        url: "/status/select/",
        params,
      }),
    }),
  }),
});

export const monitoringApi = StatusApiSlice.endpoints;

// Exportamos los hooks generados por RTK Query (incluyendo el Lazy Query)
export const { useGetStatusSelectQuery } = StatusApiSlice;

export default StatusApiSlice;

import { apiSliceWithRefresh } from "../api/apiSlice";

export const RolesApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getDirectManagerSelect: builder.query({
      query: (params) => ({
        url: "/employee/select_direct_manager/",
        params,
      }),
    }),
  }),
});

export const monitoringApi = RolesApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const { useGetDirectManagerSelectQuery } = RolesApiSlice;

export default RolesApiSlice;

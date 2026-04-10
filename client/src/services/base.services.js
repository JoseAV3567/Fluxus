import { apiSliceWithRefresh } from "../api/apiSlice";

export const StatusApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // ========================
    // -*- STATUS -*-
    // ========================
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

    // ========================
    // -*- STATE -*-
    // ========================
    getStateSelect: builder.query({
      query: (params) => ({
        url: "/state/select/",
        params,
      }),
    }),
    getState: builder.query({
      query: (params) => ({
        url: "/state/",
        params,
      }),
    }),
    getStateById: builder.query({
      query: (id) => ({
        url: `/state/${id}/`,
      }),
    }),
    postState: builder.mutation({
      query: (body) => ({
        url: `/state/`,
        method: "POST",
        body,
      }),
    }),
    putState: builder.mutation({
      query: ({ id, data }) => ({
        url: `/state/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),

    // ========================
    // -*- COUNTRY -*-
    // ========================
    getCountrySelect: builder.query({
      query: (params) => ({
        url: "/country/select/",
        params,
      }),
    }),
    getCountry: builder.query({
      query: (params) => ({
        url: "/country/",
        params,
      }),
    }),
    getCountryById: builder.query({
      query: (id) => ({
        url: `/country/${id}/`,
      }),
    }),
    postCountry: builder.mutation({
      query: (body) => ({
        url: `/country/`,
        method: "POST",
        body,
      }),
    }),
    putCountry: builder.mutation({
      query: ({ id, data }) => ({
        url: `/country/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),

    // ========================
    // -*- CITY -*-
    // ========================
    getCitySelect: builder.query({
      query: (params) => ({
        url: "/city/select/",
        params,
      }),
    }),
    getCity: builder.query({
      query: (params) => ({
        url: "/city/",
        params,
      }),
    }),
    getCityById: builder.query({
      query: (id) => ({
        url: `/city/${id}/`,
      }),
    }),
    postCity: builder.mutation({
      query: (body) => ({
        url: `/city/`,
        method: "POST",
        body,
      }),
    }),
    putCity: builder.mutation({
      query: ({ id, data }) => ({
        url: `/city/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    // ========================
    // -*- AUDIT TRAIL -*-
    // ========================
    getAuditTrail: builder.query({
      query: (params) => ({
        url: "/audit/",
        params,
      }),
    }),
  }),
});

export const monitoringApi = StatusApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  // Status
  useGetStatusSelectQuery,
  useGetStatusQuery,
  useGetStatusByIdQuery,
  useLazyGetStatusByIdQuery,
  usePostStatusMutation,
  usePutStatusMutation,

  // State
  useGetStateSelectQuery,
  useGetStateQuery,
  useGetStateByIdQuery,
  useLazyGetStateByIdQuery,
  usePostStateMutation,
  usePutStateMutation,

  // Country
  useGetCountrySelectQuery,
  useGetCountryQuery,
  useGetCountryByIdQuery,
  useLazyGetCountryByIdQuery,
  usePostCountryMutation,
  usePutCountryMutation,

  // City
  useGetCitySelectQuery,
  useGetCityQuery,
  useGetCityByIdQuery,
  useLazyGetCityByIdQuery,
  usePostCityMutation,
  usePutCityMutation,

  // Audit Trail
  useGetAuditTrailQuery,
} = StatusApiSlice;

export default StatusApiSlice;

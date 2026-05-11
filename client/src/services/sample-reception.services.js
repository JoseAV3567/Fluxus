import { apiSliceWithRefresh } from "../api/apiSlice";

export const SampleReceptionApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getSampleReceptionById: builder.query({
      query: (id) => ({
        url: `/samples-reception-logs/${id}/`,
        method: "GET",
      }),
    }),
    getSampleReceptions: builder.query({
      query: (params) => ({
        url: "/samples-reception-logs/",
        params,
      }),
    }),

    // -*- MUTATIONS -*-
    postSampleReception: builder.mutation({
      query: (data) => ({
        url: "/samples-reception-logs/",
        method: "POST",
        body: data,
      }),
    }),
    putSampleReception: builder.mutation({
      query: ({ id, data }) => ({
        url: `/samples-reception-logs/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES -*-
    getGenericNameById: builder.query({
      query: (id) => ({
        url: `/generic-names/${id}/`,
        method: "GET",
      }),
    }),
    getGenericNames: builder.query({
      query: (params) => ({
        url: "/generic-names/",
        params,
      }),
    }),

    // -*- MUTATIONS -*-
    postGenericName: builder.mutation({
      query: (data) => ({
        url: "/generic-names/",
        method: "POST",
        body: data,
      }),
    }),
    putGenericName: builder.mutation({
      query: ({ id, data }) => ({
        url: `/generic-names/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES -*-
    getCommercialNameById: builder.query({
      query: (id) => ({
        url: `/commercial-names/${id}/`,
        method: "GET",
      }),
    }),
    getCommercialNames: builder.query({
      query: (params) => ({
        url: "/commercial-names/",
        params,
      }),
    }),
    getGenericNamesSelect: builder.query({
      query: () => ({
        url: "/generic-names/select/",
        method: "GET",
      }),
    }),

    // -*- MUTATIONS -*-
    postCommercialName: builder.mutation({
      query: (data) => ({
        url: "/commercial-names/",
        method: "POST",
        body: data,
      }),
    }),
    putCommercialName: builder.mutation({
      query: ({ id, data }) => ({
        url: `/commercial-names/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES PHARMACEUTICAL-FORMS -*-
    getPharmaceuticalFormById: builder.query({
      query: (id) => ({
        url: `/pharmaceutical-forms/${id}/`,
        method: "GET",
      }),
    }),
    getPharmaceuticalForms: builder.query({
      query: (params) => ({
        url: "/pharmaceutical-forms/",
        params,
      }),
    }),
    getPharmaceuticalFormsSelect: builder.query({
      query: () => ({
        url: "/pharmaceutical-forms/select/",
        method: "GET",
      }),
    }),

    // -*- MUTATIONS -*-
    postPharmaceuticalForm: builder.mutation({
      query: (data) => ({
        url: "/pharmaceutical-forms/",
        method: "POST",
        body: data,
      }),
    }),
    putPharmaceuticalForm: builder.mutation({
      query: ({ id, data }) => ({
        url: `/pharmaceutical-forms/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
  }),
});

export const sampleReceptionApi = SampleReceptionApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetDirectManagerSelectQuery,
  useGetSampleReceptionByIdQuery,
  useGetSampleReceptionsQuery,
  usePostSampleReceptionMutation,
  usePutSampleReceptionMutation,
  useGetGenericNameByIdQuery,
  useGetGenericNamesQuery,
  usePostGenericNameMutation,
  usePutGenericNameMutation,
  useGetGenericNamesSelectQuery,
  useGetCommercialNameByIdQuery,
  useGetCommercialNamesQuery,
  usePostCommercialNameMutation,
  usePutCommercialNameMutation,
  useGetPharmaceuticalFormByIdQuery,
  useGetPharmaceuticalFormsQuery,
  useGetPharmaceuticalFormsSelectQuery,
  usePostPharmaceuticalFormMutation,
  usePutPharmaceuticalFormMutation,
} = SampleReceptionApiSlice;

export default SampleReceptionApiSlice;

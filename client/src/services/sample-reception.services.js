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

    downloadReportByDate: builder.query({
      query: (params) => ({
        url: "/samples-reception-logs/download-report-by-date/",
        method: "GET",
        params,
        responseType: "blob",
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

    // -*- QUERIES GENERIC NAMES -*-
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
    getGenericNamesSelect: builder.query({
      query: () => ({
        url: "/generic-names/select/",
        method: "GET",
      }),
    }),

    // -*- MUTATIONS GENERIC NAMES -*-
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

    // -*- QUERIES COMMERCIAL NAMES -*-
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

    // -*- MUTATIONS COMMERCIAL NAMES -*-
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

    // -*- MUTATIONS PHARMACEUTICAL-FORMS -*-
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
    // -*- QUERIES SAMPLE-TYPES -*-
    getSampleTypeById: builder.query({
      query: (id) => ({
        url: `/samples-type/${id}/`,
        method: "GET",
      }),
    }),
    getSampleTypes: builder.query({
      query: (params) => ({
        url: "/samples-type/",
        params,
      }),
    }),
    getSampleTypesSelect: builder.query({
      query: () => ({
        url: "/samples-type/select/",
        method: "GET",
      }),
    }),

    // -*- MUTATIONS SAMPLE-TYPES -*-
    postSampleType: builder.mutation({
      query: (data) => ({
        url: "/samples-type/",
        method: "POST",
        body: data,
      }),
    }),
    putSampleType: builder.mutation({
      query: ({ id, data }) => ({
        url: `/samples-type/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES AREAS -*-
    getAreasById: builder.query({
      query: (id) => ({
        url: `/areas/${id}/`,
        method: "GET",
      }),
    }),
    getAreas: builder.query({
      query: (params) => ({
        url: "/areas/",
        params,
      }),
    }),
    getAreasSelect: builder.query({
      query: () => ({
        url: "/areas/select/",
        method: "GET",
      }),
    }),

    // -*- MUTATIONS AREAS -*-
    postArea: builder.mutation({
      query: (data) => ({
        url: "/areas/",
        method: "POST",
        body: data,
      }),
    }),
    putArea: builder.mutation({
      query: ({ id, data }) => ({
        url: `/areas/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES CATEGORIES -*-
    getCategoriesById: builder.query({
      query: (id) => ({
        url: `/categories/${id}/`,
        method: "GET",
      }),
    }),
    getCategories: builder.query({
      query: (params) => ({
        url: "/categories/",
        params,
      }),
    }),
    getCategoriesSelect: builder.query({
      query: () => ({
        url: "/categories/select/",
        method: "GET",
      }),
    }),
    // -*- MUTATIONS CATEGORIES -*-
    postCategory: builder.mutation({
      query: (data) => ({
        url: "/categories/",
        method: "POST",
        body: data,
      }),
    }),
    putCategory: builder.mutation({
      query: ({ id, data }) => ({
        url: `/categories/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES REFERENCE-METHODS -*-
    getReferenceMethodById: builder.query({
      query: (id) => ({
        url: `/reference-methods/${id}/`,
        method: "GET",
      }),
    }),
    getReferenceMethods: builder.query({
      query: (params) => ({
        url: "/reference-methods/",
        params,
      }),
    }),
    getReferenceMethodsSelect: builder.query({
      query: () => ({
        url: "/reference-methods/select/",
        method: "GET",
      }),
    }),
    // -*- MUTATIONS REFERENCE-METHODS -*-
    postReferenceMethod: builder.mutation({
      query: (data) => ({
        url: "/reference-methods/",
        method: "POST",
        body: data,
      }),
    }),
    putReferenceMethod: builder.mutation({
      query: ({ id, data }) => ({
        url: `/reference-methods/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES SPECIFICATIONS -*-
    getSpecificationsById: builder.query({
      query: (id) => ({
        url: `/specifications/${id}/`,
        method: "GET",
      }),
    }),
    getSpecificationsSelect: builder.query({
      query: () => ({
        url: "/specifications/select/",
        method: "GET",
      }),
    }),
    getSpecifications: builder.query({
      query: (params) => ({
        url: "/specifications/",
        params,
      }),
    }),
    //-*- SPECIFICATIONS MUTATIONS-*-
    postSpecification: builder.mutation({
      query: (data) => ({
        url: "/specifications/",
        method: "POST",
        body: data,
      }),
    }),
    putSpecification: builder.mutation({
      query: ({ id, data }) => ({
        url: `/specifications/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
    // -*- QUERIES DETERMINATIONS -*-
    getDeterminationsById: builder.query({
      query: (id) => ({
        url: `/determinations/${id}/`,
        method: "GET",
      }),
    }),
    getDeterminationsSelect: builder.query({
      query: () => ({
        url: "/determinations/select/",
        method: "GET",
      }),
    }),
    getDeterminations: builder.query({
      query: (params) => ({
        url: "/determinations/",
        params,
      }),
    }),
    //-*- DETERMINATIONS MUTATIONS-*-
    postDeterminations: builder.mutation({
      query: (data) => ({
        url: "/determinations/",
        method: "POST",
        body: data,
      }),
    }),
    putDeterminations: builder.mutation({
      query: ({ id, data }) => ({
        url: `/determinations/${id}/`,
        method: "PUT",
        body: data,
      }),
    }),
  }),
});

export const sampleReceptionApi = SampleReceptionApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  // -*- SAMPLE RECEPTION -*-
  useGetSampleReceptionByIdQuery,
  useGetSampleReceptionsQuery,
  useDownloadReportByDateQuery,
  useLazyDownloadReportByDateQuery,
  usePostSampleReceptionMutation,
  usePutSampleReceptionMutation,
  // -*- GENERIC NAMES -*-
  useGetGenericNameByIdQuery,
  useGetGenericNamesQuery,
  usePostGenericNameMutation,
  usePutGenericNameMutation,
  useGetGenericNamesSelectQuery,
  // -*- COMMERCIAL NAMES -*-
  useGetCommercialNameByIdQuery,
  useGetCommercialNamesQuery,
  usePostCommercialNameMutation,
  usePutCommercialNameMutation,
  // -*- PHARMACEUTICAL-FORMS -*-
  useGetPharmaceuticalFormByIdQuery,
  useGetPharmaceuticalFormsQuery,
  useGetPharmaceuticalFormsSelectQuery,
  usePostPharmaceuticalFormMutation,
  usePutPharmaceuticalFormMutation,
  // -*- SAMPLE-TYPES -*-
  useGetSampleTypeByIdQuery,
  useGetSampleTypesQuery,
  useGetSampleTypesSelectQuery,
  usePostSampleTypeMutation,
  usePutSampleTypeMutation,
  // -*- AREAS -*-
  useGetAreasByIdQuery,
  useGetAreasQuery,
  useGetAreasSelectQuery,
  usePostAreaMutation,
  usePutAreaMutation,
  // -*- CATEGORIES -*-
  useGetCategoriesByIdQuery,
  useGetCategoriesQuery,
  useGetCategoriesSelectQuery,
  usePostCategoryMutation,
  usePutCategoryMutation,
  // -*- REFERENCE-METHODS -*-
  useGetReferenceMethodByIdQuery,
useGetReferenceMethodsQuery,
  useGetReferenceMethodsSelectQuery,
  usePostReferenceMethodMutation,
  usePutReferenceMethodMutation,
  // -*- SPECIFICATIONS -*-
  useGetSpecificationsSelectQuery,
  useGetSpecificationsByIdQuery,
  useGetSpecificationsQuery,
  usePostSpecificationMutation,
  usePutSpecificationMutation,
  // -*- DETERMINATIONS -*-
  useGetDeterminationsByIdQuery,
  useGetDeterminationsSelectQuery,
  useGetDeterminationsQuery,
  usePostDeterminationsMutation,
  usePutDeterminationsMutation,
} = SampleReceptionApiSlice;

export default SampleReceptionApiSlice;

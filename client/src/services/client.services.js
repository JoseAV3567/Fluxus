import { apiSliceWithRefresh } from "../api/apiSlice";

export const clientApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- CLIENT (CLIENTE PRINCIPAL) -*-
    getClientSelect: builder.query({
      query: (params) => ({
        url: "/client/select/",
        params,
      }),
    }),
    getClient: builder.query({
      query: (params) => ({
        url: "/client/",
        params,
      }),
    }),
    getLastClientFolio: builder.query({
      query: () => ({
        url: "/client/last-folio/",
      }),
    }),
    getClientById: builder.query({
      query: (id) => ({
        url: `/client/${id}/`,
      }),
    }),
    postClient: builder.mutation({
      query: (body) => ({
        url: `/client/`,
        method: "POST",
        body,
      }),
    }),
    putClient: builder.mutation({
      query: ({ id, data }) => ({
        url: `/client/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteClient: builder.mutation({
      query: (id) => ({
        url: `/client/${id}/`,
        method: "DELETE",
      }),
    }),

    // -*- CLIENT CONTACT (CONTACTOS DEL CLIENTE) -*-
    getClientContactSelect: builder.query({
      query: (params) => ({
        url: "/client-contact/select/",
        params,
      }),
    }),
    getClientContact: builder.query({
      query: (params) => ({
        url: "/client-contact/",
        params,
      }),
    }),
    getClientContactById: builder.query({
      query: (id) => ({
        url: `/client-contact/${id}/`,
      }),
    }),
    postClientContact: builder.mutation({
      query: (body) => ({
        url: `/client-contact/`,
        method: "POST",
        body,
      }),
    }),
    putClientContact: builder.mutation({
      query: ({ id, data }) => ({
        url: `/client-contact/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteClientContact: builder.mutation({
      query: (id) => ({
        url: `/client-contact/${id}/`,
        method: "DELETE",
      }),
    }),

    // -*- CLIENT ADDRESS (DIRECCIONES DEL CLIENTE) -*-
    getClientAddressSelect: builder.query({
      query: (params) => ({
        url: "/client-address/select/",
        params,
      }),
    }),
    getClientAddress: builder.query({
      query: (params) => ({
        url: "/client-address/",
        params,
      }),
    }),
    getClientAddressById: builder.query({
      query: (id) => ({
        url: `/client-address/${id}/`,
      }),
    }),
    postClientAddress: builder.mutation({
      query: (body) => ({
        url: `/client-address/`,
        method: "POST",
        body,
      }),
    }),
    putClientAddress: builder.mutation({
      query: ({ id, data }) => ({
        url: `/client-address/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteClientAddress: builder.mutation({
      query: (id) => ({
        url: `/client-address/${id}/`,
        method: "DELETE",
      }),
    }),

    // -*- CLIENT SAMPLE (MUESTRAS DEL CLIENTE) -*-
    getClientSampleSelect: builder.query({
      query: (params) => ({
        url: "/client-sample/select/",
        params,
      }),
    }),
    getClientSample: builder.query({
      query: (params) => ({
        url: "/client-sample/",
        params,
      }),
    }),
    getClientSampleById: builder.query({
      query: (id) => ({
        url: `/client-sample/${id}/`,
      }),
    }),
    postClientSample: builder.mutation({
      query: (body) => ({
        url: `/client-sample/`,
        method: "POST",
        body,
      }),
    }),
    putClientSample: builder.mutation({
      query: ({ id, data }) => ({
        url: `/client-sample/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteClientSample: builder.mutation({
      query: (id) => ({
        url: `/client-sample/${id}/`,
        method: "DELETE",
      }),
    }),

    // -*- FINANCIAL INFORMATION (INFO FINANCIERA) -*-
    getFinancialInformationSelect: builder.query({
      query: (params) => ({
        url: "/financial-information/select/",
        params,
      }),
    }),
    getFinancialInformation: builder.query({
      query: (params) => ({
        url: "/financial-information/",
        params,
      }),
    }),
    getFinancialInformationById: builder.query({
      query: (id) => ({
        url: `/financial-information/${id}/`,
      }),
    }),
    postFinancialInformation: builder.mutation({
      query: (body) => ({
        url: `/financial-information/`,
        method: "POST",
        body,
      }),
    }),
    putFinancialInformation: builder.mutation({
      query: ({ id, data }) => ({
        url: `/financial-information/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteFinancialInformation: builder.mutation({
      query: (id) => ({
        url: `/financial-information/${id}/`,
        method: "DELETE",
      }),
    }),
  }),
});

// -*- HOOKS EXPORTS -*-
export const {
  // Client
  useGetClientSelectQuery,
  useGetClientQuery,
  useGetClientByIdQuery,
  useLazyGetClientByIdQuery,
  usePostClientMutation,
  usePutClientMutation,
  useDeleteClientMutation,
  useGetLastClientFolioQuery,

  // Client Contact
  useGetClientContactSelectQuery,
  useGetClientContactQuery,
  useGetClientContactByIdQuery,
  usePostClientContactMutation,
  usePutClientContactMutation,
  useDeleteClientContactMutation,

  // Client Address
  useGetClientAddressSelectQuery,
  useGetClientAddressQuery,
  useGetClientAddressByIdQuery,
  usePostClientAddressMutation,
  usePutClientAddressMutation,
  useDeleteClientAddressMutation,

  // Client Sample
  useGetClientSampleSelectQuery,
  useGetClientSampleQuery,
  useGetClientSampleByIdQuery,
  usePostClientSampleMutation,
  usePutClientSampleMutation,
  useDeleteClientSampleMutation,

  // Financial Information
  useGetFinancialInformationSelectQuery,
  useGetFinancialInformationQuery,
  useGetFinancialInformationByIdQuery,
  usePostFinancialInformationMutation,
  usePutFinancialInformationMutation,
  useDeleteFinancialInformationMutation,
} = clientApiSlice;

import { apiSliceWithRefresh } from "../api/apiSlice";

export const rosterApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // ==========================================
    // -*- EMPLOYEE -*-
    // ==========================================
    getEmployeeSelect: builder.query({
      query: (params) => ({
        url: "/employee/select/",
        params,
      }),
    }),
    getEmployee: builder.query({
      query: (params) => ({
        url: "/employee/",
        params,
      }),
    }),
    getEmployeeById: builder.query({
      query: (id) => ({
        url: `/employee/${id}/`,
      }),
    }),
    postEmployee: builder.mutation({
      query: (body) => ({
        url: `/employee/`,
        method: "POST",
        body,
      }),
    }),
    putEmployee: builder.mutation({
      query: ({ id, data }) => ({
        url: `/employee/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteEmployee: builder.mutation({
      query: (id) => ({
        url: `/employee/${id}/`,
        method: "DELETE",
      }),
    }),

    // ==========================================
    // -*- DEPARTMENT -*-
    // ==========================================
    getDepartmentSelect: builder.query({
      query: (params) => ({
        url: "/department/select/",
        params,
      }),
    }),
    getDepartment: builder.query({
      query: (params) => ({
        url: "/department/",
        params,
      }),
    }),
    getDepartmentById: builder.query({
      query: (id) => ({
        url: `/department/${id}/`,
      }),
    }),
    postDepartment: builder.mutation({
      query: (body) => ({
        url: `/department/`,
        method: "POST",
        body,
      }),
    }),
    putDepartment: builder.mutation({
      query: ({ id, data }) => ({
        url: `/department/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteDepartment: builder.mutation({
      query: (id) => ({
        url: `/department/${id}/`,
        method: "DELETE",
      }),
    }),

    // ==========================================
    // -*- POSITION (PUESTOS) -*-
    // ==========================================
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
    deletePosition: builder.mutation({
      query: (id) => ({
        url: `/position/${id}/`,
        method: "DELETE",
      }),
    }),

    // ==========================================
    // -*- MEDICAL RECORD (DATOS MÉDICOS) -*-
    // ==========================================
    getMedicalRecord: builder.query({
      query: (params) => ({
        url: "/medical-record/",
        params,
      }),
    }),
    getMedicalRecordById: builder.query({
      query: (id) => ({
        url: `/medical-record/${id}/`,
      }),
    }),
    postMedicalRecord: builder.mutation({
      query: (body) => ({
        url: `/medical-record/`,
        method: "POST",
        body,
      }),
    }),
    putMedicalRecord: builder.mutation({
      query: ({ id, data }) => ({
        url: `/medical-record/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteMedicalRecord: builder.mutation({
      query: (id) => ({
        url: `/medical-record/${id}/`,
        method: "DELETE",
      }),
    }),

    // ==========================================
    // -*- EMERGENCY CONTACT -*-
    // ==========================================
    getEmergencyContact: builder.query({
      query: (params) => ({
        url: "/emergency-contact/",
        params,
      }),
    }),
    getEmergencyContactById: builder.query({
      query: (id) => ({
        url: `/emergency-contact/${id}/`,
      }),
    }),
    postEmergencyContact: builder.mutation({
      query: (body) => ({
        url: `/emergency-contact/`,
        method: "POST",
        body,
      }),
    }),
    putEmergencyContact: builder.mutation({
      query: ({ id, data }) => ({
        url: `/emergency-contact/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteEmergencyContact: builder.mutation({
      query: (id) => ({
        url: `/emergency-contact/${id}/`,
        method: "DELETE",
      }),
    }),

    // ==========================================
    // -*- EMPLOYEE ADDRESS -*-
    // ==========================================
    getEmployeeAddress: builder.query({
      query: (params) => ({
        url: "/employee-address/",
        params,
      }),
    }),
    getEmployeeAddressById: builder.query({
      query: (id) => ({
        url: `/employee-address/${id}/`,
      }),
    }),
    postEmployeeAddress: builder.mutation({
      query: (body) => ({
        url: `/employee-address/`,
        method: "POST",
        body,
      }),
    }),
    putEmployeeAddress: builder.mutation({
      query: ({ id, data }) => ({
        url: `/employee-address/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteEmployeeAddress: builder.mutation({
      query: (id) => ({
        url: `/employee-address/${id}/`,
        method: "DELETE",
      }),
    }),

    // ==========================================
    // -*- SUPERVISION -*-
    // ==========================================
    getSupervision: builder.query({
      query: (params) => ({
        url: "/supervision/",
        params,
      }),
    }),
    getSupervisionById: builder.query({
      query: (id) => ({
        url: `/supervision/${id}/`,
      }),
    }),
    postSupervision: builder.mutation({
      query: (body) => ({
        url: `/supervision/`,
        method: "POST",
        body,
      }),
    }),
    putSupervision: builder.mutation({
      query: ({ id, data }) => ({
        url: `/supervision/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
    deleteSupervision: builder.mutation({
      query: (id) => ({
        url: `/supervision/${id}/`,
        method: "DELETE",
      }),
    }),
  }),
});

// -*- HOOKS EXPORTS -*-
export const {
  // Employee
  useGetEmployeeSelectQuery,
  useGetEmployeeQuery,
  useGetEmployeeByIdQuery,
  useLazyGetEmployeeByIdQuery,
  usePostEmployeeMutation,
  usePutEmployeeMutation,
  useDeleteEmployeeMutation,

  // Department
  useGetDepartmentSelectQuery,
  useGetDepartmentQuery,
  useGetDepartmentByIdQuery,
  usePostDepartmentMutation,
  usePutDepartmentMutation,
  useDeleteDepartmentMutation,

  // Position
  useGetPositionSelectQuery,
  useGetPositionQuery,
  useGetPositionByIdQuery,
  usePostPositionMutation,
  usePutPositionMutation,
  useDeletePositionMutation,

  // Medical Record
  useGetMedicalRecordQuery,
  useGetMedicalRecordByIdQuery,
  usePostMedicalRecordMutation,
  usePutMedicalRecordMutation,
  useDeleteMedicalRecordMutation,

  // Emergency Contact
  useGetEmergencyContactQuery,
  useGetEmergencyContactByIdQuery,
  usePostEmergencyContactMutation,
  usePutEmergencyContactMutation,
  useDeleteEmergencyContactMutation,

  // Employee Address
  useGetEmployeeAddressQuery,
  useGetEmployeeAddressByIdQuery,
  usePostEmployeeAddressMutation,
  usePutEmployeeAddressMutation,
  useDeleteEmployeeAddressMutation,

  // Supervision
  useGetSupervisionQuery,
  useGetSupervisionByIdQuery,
  usePostSupervisionMutation,
  usePutSupervisionMutation,
  useDeleteSupervisionMutation,
} = rosterApiSlice;

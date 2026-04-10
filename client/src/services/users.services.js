import { apiSliceWithRefresh } from "../api/apiSlice";

export const UsersApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: (params) => ({
        url: "/users",
        params,
      }),
    }),
    getPermissionsSelect: builder.query({
      query: (params) => ({
        url: "/permission/select/",
        params,
      }),
    }),
    getRolesSelect: builder.query({
      query: (params) => ({
        url: "/roles/select/",
        params,
      }),
    }),
    getUserById: builder.query({
      query: (id) => ({
        url: `/users/${id}/`,
      }),
    }),

    postUser: builder.mutation({
      query: (body) => ({
        url: `/users/`,
        method: "POST",
        body,
      }),
    }),
    putUser: builder.mutation({
      query: ({ id, data }) => ({
        url: `/users/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),

    resetDefaultPassword: builder.mutation({
      query: (userId) => ({
        url: `/users/${userId}/reset-default/`,
        method: "POST",
      }),
    }),

    restorePasswordHistory: builder.mutation({
      query: ({ userId, historyId }) => ({
        url: `/users/${userId}/restore-history/${historyId}/`,
        method: "POST",
      }),
    }),

    requestUnlockCode: builder.mutation({
      query: (body) => ({
        url: `/users/request-unlock-code/`,
        method: "POST",
        body,
      }),
    }),

    verifyUnlockCode: builder.mutation({
      query: (body) => ({
        url: `/users/verify-unlock-code/`,
        method: "POST",
        body,
      }),
    }),
    createFromEmployee: builder.mutation({
      query: (payload) => ({
        url: "/users/create-from-employee/",
        method: "POST",
        body: payload,
      }),
    }),
    verifyEmployeeUser: builder.query({
      query: (params) => ({
        url: `/users/verify-employee-user/`,
        method: "GET",
        params,
      }),
    }),
    // En UsersApiSlice
    changePassword: builder.mutation({
      query: ({ id, data }) => ({
        url: `/users/${id}/change-password-login/`,
        method: "PUT",
        body: data,
      }),
    }),
  }),
});

export const monitoringApi = UsersApiSlice.endpoints;

// 2. Exportamos los hooks generados por RTK Query
export const {
  // users
  useGetUsersQuery,
  useGetPermissionsSelectQuery,
  useGetRolesSelectQuery,
  usePostUserMutation,
  useGetUserByIdQuery,
  usePutUserMutation,
  useResetDefaultPasswordMutation,
  useRestorePasswordHistoryMutation,
  useCreateFromEmployeeMutation,
  useLazyVerifyEmployeeUserQuery,
  useChangePasswordMutation,

  // 💡 Y EXPORTAMOS TUS NUEVOS HOOKS AQUÍ ABAJO
  useRequestUnlockCodeMutation,
  useVerifyUnlockCodeMutation,
} = UsersApiSlice;

export default UsersApiSlice;

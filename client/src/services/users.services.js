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

    // 💡 TUS DOS NUEVAS MUTACIONES PARA EL DESBLOQUEO CON 6 DÍGITOS
    requestUnlockCode: builder.mutation({
      query: (body) => ({
        // body recibe { email: "correo@ejemplo.com" }
        url: `/users/request-unlock-code/`,
        method: "POST",
        body,
      }),
    }),

    verifyUnlockCode: builder.mutation({
      query: (body) => ({
        // body recibe { email: "correo@ejemplo.com", codigo: "123456" }
        url: `/users/verify-unlock-code/`,
        method: "POST",
        body,
      }),
    }),

    // getExcelReportByDate: builder.query({ ... })
  }),
});

export const monitoringApi = UsersApiSlice.endpoints;

// 2. Exportamos los hooks generados por RTK Query
export const {
  useGetUsersQuery,
  useGetPermissionsSelectQuery,
  useGetRolesSelectQuery,
  usePostUserMutation,
  useGetUserByIdQuery,
  usePutUserMutation,

  useResetDefaultPasswordMutation,
  useRestorePasswordHistoryMutation,

  // 💡 Y EXPORTAMOS TUS NUEVOS HOOKS AQUÍ ABAJO
  useRequestUnlockCodeMutation,
  useVerifyUnlockCodeMutation,
} = UsersApiSlice;

export default UsersApiSlice;

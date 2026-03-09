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

    // getExcelReportByDate: builder.query({
    //   query: (params) => ({
    //     url: "/humidity-temperature/download-report-by-date/",
    //     params,
    //     method: "GET",
    //     responseType: "blob",
    //   }),
    // }),
  }),
});

export const monitoringApi = UsersApiSlice.endpoints;

// 2. Exportamos los hooks generados por RTK Query
export const {
  useGetUsersQuery,
  useGetPermissionsSelectQuery,
  useGetRolesSelectQuery,
  usePostUserMutation, // <--- AHORA EXPORTAMOS EL HOOK DE MUTACIÓN
  useGetUserByIdQuery,
  usePutUserMutation,
} = UsersApiSlice;

export default UsersApiSlice;

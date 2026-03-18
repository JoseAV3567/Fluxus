import { apiSliceWithRefresh } from "../api/apiSlice";

export const RolesApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getRolesSelect: builder.query({
      query: (params) => ({
        url: "/roles/select/",
        params,
      }),
    }),
    getRoles: builder.query({
      query: (params) => ({
        url: "/roles/",
        params,
      }),
    }),
    getRolesById: builder.query({
      query: (id) => ({
        url: `/roles/${id}/`,
      }),
    }),

    // -*- MUTATIONS -*-
    postRoles: builder.mutation({
      query: (body) => ({
        url: `/roles/`,
        method: "POST",
        body,
      }),
    }),
    putRoles: builder.mutation({
      query: ({ id, data }) => ({
        url: `/roles/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
  }),
});

export const monitoringApi = RolesApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetRolesSelectQuery,
  useGetRolesQuery,
  useGetRolesByIdQuery,
  useLazyGetRolesByIdQuery,
  usePostRolesMutation,
  usePutRolesMutation,
} = RolesApiSlice;

export default RolesApiSlice;

import { apiSliceWithRefresh } from "../api/apiSlice";

export const PermissionApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getPermissionSelect: builder.query({
      query: (params) => ({
        url: "/permission/select/",
        params,
      }),
    }),
    getPermission: builder.query({
      query: (params) => ({
        url: "/permission/",
        params,
      }),
    }),
    getPermissionById: builder.query({
      query: (id) => ({
        url: `/permission/${id}/`,
      }),
    }),

    // -*- MUTATIONS -*-
    postPermission: builder.mutation({
      query: (body) => ({
        url: `/permission/`,
        method: "POST",
        body,
      }),
    }),
    putPermission: builder.mutation({
      query: ({ id, data }) => ({
        url: `/permission/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
  }),
});

export const monitoringApi = PermissionApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetPermissionSelectQuery,
  useGetPermissionQuery,
  useGetPermissionByIdQuery,
  useLazyGetPermissionByIdQuery,
  usePostPermissionMutation,
  usePutPermissionMutation,
} = PermissionApiSlice;

export default PermissionApiSlice;

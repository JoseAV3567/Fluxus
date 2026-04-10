import { apiSliceWithRefresh } from "../api/apiSlice";

export const DepartmentApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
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

    // -*- MUTATIONS -*-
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
  }),
});

export const monitoringApi = DepartmentApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetDepartmentSelectQuery,
  useGetDepartmentQuery,
  useGetDepartmentByIdQuery,
  useLazyGetDepartmentByIdQuery,
  usePostDepartmentMutation,
  usePutDepartmentMutation,
} = DepartmentApiSlice;

export default DepartmentApiSlice;

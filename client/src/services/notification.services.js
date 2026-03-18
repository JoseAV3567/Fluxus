import { apiSliceWithRefresh } from "../api/apiSlice";

export const NotificationApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // -*- QUERIES -*-
    getNotificationSelect: builder.query({
      query: (params) => ({
        url: "/notification/select/",
        params,
      }),
    }),
    getNotification: builder.query({
      query: (params) => ({
        url: "/notification/",
        params,
      }),
    }),
    getNotificationById: builder.query({
      query: (id) => ({
        url: `/notification/${id}/`,
      }),
    }),
    // LO MOVIMOS AQUÍ: Al ser para obtener datos, debe ser un 'query'
    getNotificationByUser: builder.query({
      query: ({ id }) => ({
        url: `/notification/by-id/${id}/`,
      }),
    }),

    // -*- MUTATIONS -*-
    postNotification: builder.mutation({
      query: (body) => ({
        url: `/notification/`,
        method: "POST",
        body,
      }),
    }),
    putNotification: builder.mutation({
      query: ({ id, data }) => ({
        url: `/notification/${id}/`,
        method: "PATCH",
        body: data,
      }),
    }),
  }),
});

export const monitoringApi = NotificationApiSlice.endpoints;

// -*- HOOKS EXPORTS -*-
export const {
  useGetNotificationSelectQuery,
  useGetNotificationQuery,
  useGetNotificationByIdQuery,
  useGetNotificationByUserQuery, // <-- Exportamos el nuevo hook
  useLazyGetNotificationByIdQuery,
  usePostNotificationMutation,
  usePutNotificationMutation,
} = NotificationApiSlice;

export default NotificationApiSlice;
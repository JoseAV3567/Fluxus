import { apiSliceWithRefresh } from "../api/apiSlice";

export const MonitoringApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    // getAspirantNotificationsByUser: builder.query({
    // 	query: id => ({
    // 		url: `/aspirants/results/search-notifications-pass-exam/${id}/`,
    // 		method: 'GET',
    // 	}),
    // }),
    getHumidityTemperature: builder.query({
      query: (params) => ({
        url: "/humidity-temperature",
        params,
      }),
    }),
  }),
});

export const monitoringApi = MonitoringApiSlice.endpoints;

export default MonitoringApiSlice;

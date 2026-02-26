import { apiSliceWithRefresh } from "../api/apiSlice";

export const MonitoringApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    getHumidityTemperature: builder.query({
      query: (params) => ({
        url: "/humidity-temperature",
        params,
      }),
    }),
    // ... tus imports ...

    getExcelReportByDate: builder.query({
      query: (params) => ({
        url: "/humidity-temperature/download-report-by-date",
        params,
        // -*- SI TU API SLICE USA FETCH -*-
        responseHandler: (response) => response.blob(),
        // -*- SI TU API SLICE USA AXIOS -*-
        responseType: "blob",
      }),
    }),
  }),
});

export const monitoringApi = MonitoringApiSlice.endpoints;

export default MonitoringApiSlice;

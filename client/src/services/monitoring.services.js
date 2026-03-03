import { apiSliceWithRefresh } from "../api/apiSlice";

export const MonitoringApiSlice = apiSliceWithRefresh.injectEndpoints({
  endpoints: (builder) => ({
    getHumidityTemperature: builder.query({
      query: (params) => ({
        url: "/humidity-temperature/",
        params,
      }),
    }),

    getExcelReportByDate: builder.query({
      query: (params) => ({
        url: "/humidity-temperature/download-report-by-date/",
        params,
        method: "GET",
        responseType: "blob", // <--- AHORA SÍ LO VA A RESPETAR
      }),
    }),
  }),
});

export const monitoringApi = MonitoringApiSlice.endpoints;

// Exportamos los hooks generados por RTK Query (incluyendo el Lazy Query)
export const {
  useGetHumidityTemperatureQuery,
  useLazyGetExcelReportByDateQuery,
} = MonitoringApiSlice;

export default MonitoringApiSlice;

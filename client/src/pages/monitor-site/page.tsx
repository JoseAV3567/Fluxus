import * as React from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { ChartAreaInteractive } from "./components/chart-area-interactive"
import { DataTable } from "./components/data-table"
import { SectionCards } from "./components/section-cards"
import { monitoringApi } from '@/services/monitoring.services';

export default function Page() {
  // 1. Estados para los filtros de fecha (movidos desde DataTable)
  const [startDate, setStartDate] = React.useState<string>("")
  const [endDate, setEndDate] = React.useState<string>("")

  // 2. Obtenemos los datos de la API
  const { data, refetch, isLoading } = monitoringApi.getHumidityTemperature.useQuery();
  // const { data, refetch, isLoading } = monitoringApi.getExcelReportByDate.useQuery();


  // 3. Extraemos el arreglo de datos original
  const rawTableData = Array.isArray(data) ? data : (data?.results || []);

  // 4. NUEVO: Filtramos los datos en la página principal
  const filteredData = React.useMemo(() => {
    if (!startDate && !endDate) return rawTableData;

    return rawTableData.filter((item) => {
      const rawDate = item["Fecha"] || item.fecha || item.date;
      if (!rawDate) return true;

      const itemDateOnly = String(rawDate).split('T')[0];

      if (startDate && itemDateOnly < startDate) return false;
      if (endDate && itemDateOnly > endDate) return false;

      return true;
    });
  }, [rawTableData, startDate, endDate]);

  // A. Transformar datos FILTRADOS para SectionCards
  const dynamicCriticalData = filteredData.map(item => ({
    id: item.id,
    temperatura: Number(item["Temperatura (°C)"] || 0),
    humedad: Number(item["Humedad Relativa (%)"] || 0),
    fecha: item["Fecha"] ? `${item["Fecha"]}T${item["Hora"] || '00:00:00'}` : new Date().toISOString()
  }));

  // B. Transformar datos FILTRADOS para ChartAreaInteractive
  const dynamicChartData = filteredData.map(item => ({
    date: item["Fecha"] || new Date().toISOString().split('T')[0],
    desktop: Number(item["Temperatura (°C)"] || 0),
    mobile: Number(item["Humedad Relativa (%)"] || 0),
  })).reverse();

  // Handler para recibir cambios desde la DataTable
  const handleDateChange = (newStart: string, newEnd: string) => {
    setStartDate(newStart)
    setEndDate(newEnd)
  }

  return (
    <BaseLayout title="Monitor de temperatura y humedad del site" description="Estadística en tiempo real de la temperatura y humedad del site, con alertas para valores críticos, tendencias y reportes automatizados.">
      <div className="px-4 lg:px-6 space-y-6">

        {isLoading ? (
          <div className="flex h-32 items-center justify-center text-muted-foreground border rounded-lg bg-muted/20">
            Cargando métricas...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SectionCards
              type="temperature"
              data={dynamicCriticalData}
              limits={{ min: 10, max: 35 }} 
            />

            <SectionCards
              type="humidity"
              data={dynamicCriticalData}
              limits={{ min: 20, max: 60 }}
            />
          </div>
        )}

        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-muted-foreground border rounded-lg bg-muted/20">
            Cargando gráfica...
          </div>
        ) : (
          <ChartAreaInteractive
            data={dynamicChartData}
            title="Histórico de Temperatura y Humedad"
          />
        )}
      </div>

      <div className="@container/main mt-6">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            Cargando datos de la tabla...
          </div>
        ) : (
          <DataTable
            data={filteredData} // <-- Pasamos la data ya filtrada
            enableActions={false}
            enableSelection={false}
            enableAddSection={false}
            storageKey="local-data"
            // NUEVO: Pasamos las props de los filtros
            startDate={startDate}
            endDate={endDate}
            onDateChange={handleDateChange}
          />
        )}
      </div>
    </BaseLayout>
  )
}
"use client"

import * as React from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { ChartAreaInteractive } from "./components/chart-area-interactive"
import { DataTable } from "./components/data-table"
import { SectionCards } from "./components/section-cards"
// Importamos los hooks de tu API Slice
import {
  useGetHumidityTemperatureQuery,
  useLazyGetExcelReportByDateQuery
} from '@/services/monitoring.services';

export default function Page() {
  const [startDate, setStartDate] = React.useState<string>("")
  const [endDate, setEndDate] = React.useState<string>("")
  const [isDownloading, setIsDownloading] = React.useState(false)

  // 1. Obtenemos los datos iniciales
  const { data, isLoading } = useGetHumidityTemperatureQuery({});

  // 2. Hook para descargar el Excel manualmente (Lazy Query)
  const [triggerExcelDownload] = useLazyGetExcelReportByDateQuery();

  const rawTableData = Array.isArray(data) ? data : (data?.results || []);

  const filteredData = React.useMemo(() => {
    if (!startDate && !endDate) return rawTableData;

    return rawTableData.filter((item) => {
      const rawDate = item["Fecha"] || item.fecha || item.date || item.fecha_captura;
      if (!rawDate) return true;

      const itemDateOnly = String(rawDate).split('T')[0];

      if (startDate && itemDateOnly < startDate) return false;
      if (endDate && itemDateOnly > endDate) return false;

      return true;
    });
  }, [rawTableData, startDate, endDate]);

  const dynamicCriticalData = filteredData.map(item => ({
    id: item.id,
    temperatura: Number(item["Temperatura (°C)"] || item.temperatura || 0),
    humedad: Number(item["Humedad Relativa (%)"] || item.humedad || 0),
    fecha: item["Fecha"] || item.fecha_captura ? `${item["Fecha"] || item.fecha_captura}T${item["Hora"] || item.hora_captura || '00:00:00'}` : new Date().toISOString()
  }));

  const dynamicChartData = filteredData.map(item => ({
    date: item["Fecha"] || item.fecha_captura || new Date().toISOString().split('T')[0],
    desktop: Number(item["Temperatura (°C)"] || item.temperatura || 0),
    mobile: Number(item["Humedad Relativa (%)"] || item.humedad || 0),
  }));

  const handleDateChange = (newStart: string, newEnd: string) => {
    setStartDate(newStart)
    setEndDate(newEnd)
  }
  const handleDownloadExcel = async () => {
    if (!startDate || !endDate) return;
    setIsDownloading(true);

    try {
      const blob = await triggerExcelDownload({
        start_date: startDate,
        end_date: endDate
      }).unwrap();

      // blob ya debería ser un archivo real aquí
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Reporte_${startDate}_al_${endDate}.xlsx`);

      document.body.appendChild(link);
      link.click();

      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

    } catch (error) {
      console.error("Error al descargar:", error);
    } finally {
      setIsDownloading(false);
    }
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
            data={filteredData}
            enableActions={false}
            enableSelection={false}
            enableAddSection={false}
            storageKey="local-data"
            startDate={startDate}
            endDate={endDate}
            onDateChange={handleDateChange}
            // Props para la descarga
            onDownloadExcel={handleDownloadExcel}
            isDownloading={isDownloading}
          />
        )}
      </div>
    </BaseLayout>
  )
}
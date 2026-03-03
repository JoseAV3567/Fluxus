"use client"

import * as React from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { ChartAreaInteractive } from "./components/chart-area-interactive"
import { DataTable } from "./components/data-table"
import { SectionCards } from "./components/section-cards"
import {
  useGetHumidityTemperatureQuery,
  useLazyGetExcelReportByDateQuery
} from '@/services/monitoring.services';

export default function Page() {
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  })

  // Estados de los filtros
  const [startDate, setStartDate] = React.useState<string>("")
  const [endDate, setEndDate] = React.useState<string>("")
  const [timeBlock, setTimeBlock] = React.useState<string>("") // Agregamos el bloque horario
  const [isDownloading, setIsDownloading] = React.useState(false)

  // 1. Armamos un objeto con los filtros activos. 
  // Esto evita mandar variables vacías a Django (ej. start_date="")
  const filterParams = {
    ...(startDate && { start_date: startDate }),
    ...(endDate && { end_date: endDate }),
    ...(timeBlock && { bloque: timeBlock }), // 'bloque' es el nombre que le dimos en el FilterSet de Django
  }

  // 2. Petición para la TABLA (Paginada + Filtros)
  const { data: apiResponse, isLoading } = useGetHumidityTemperatureQuery({
    page: pagination.pageIndex + 1,
    page_size: pagination.pageSize,
    ...filterParams, // Inyectamos los filtros
  });

  // 3. Petición para la GRÁFICA (Sin paginar + Filtros)
  const { data: chartResponse, isLoading: isChartLoading } = useGetHumidityTemperatureQuery({
    nopaged: 'true',
    ...filterParams, // Inyectamos los mismos filtros
  });


  // 4. Hook para descargar el Excel manualmente (Lazy Query)
  const [triggerExcelDownload] = useLazyGetExcelReportByDateQuery();

  // Handlers para actualizar estados y resetear paginación
  const handleDateChange = (newStart: string, newEnd: string) => {
    setStartDate(newStart)
    setEndDate(newEnd)
    setPagination(prev => ({ ...prev, pageIndex: 0 })) // Regresar a la página 1
  }

  const handleTimeBlockChange = (newBlock: string) => {
    setTimeBlock(newBlock)
    setPagination(prev => ({ ...prev, pageIndex: 0 })) // Regresar a la página 1
  }

  const handleDownloadExcel = async () => {
    if (!startDate || !endDate) return;
    setIsDownloading(true);

    try {
      const blob = await triggerExcelDownload({
        start_date: startDate,
        end_date: endDate
      }).unwrap();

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
              data={apiResponse?.data || []}
              limits={{ min: 10, max: 35 }}
            />
            <SectionCards
              type="humidity"
              data={apiResponse?.data || []}
              limits={{ min: 20, max: 60 }}
            />
          </div>
        )}

        {isChartLoading ? (
          <div className="flex h-64 items-center justify-center text-muted-foreground border rounded-lg bg-muted/20">
            Cargando gráfica...
          </div>
        ) : (
          <ChartAreaInteractive
            paginatedData={apiResponse?.data || []}
            allData={chartResponse || []} // <--- AGRÉGALE EL ?.data
            isLoading={isChartLoading || isLoading}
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
            data={apiResponse?.data || []}
            pageCount={apiResponse?.pagination?.end_page ?? -1}
            pagination={pagination}
            onPaginationChange={setPagination}
            manualPagination={true}
            enableActions={false}
            enableSelection={false}
            enableAddSection={false}
            storageKey="local-data"

            // Pasamos los estados de los filtros
            startDate={startDate}
            endDate={endDate}
            timeBlock={timeBlock}

            isDownloading={isDownloading}

            // Pasamos las funciones para actualizar
            onDateChange={handleDateChange}
            onTimeBlockChange={handleTimeBlockChange}
            onDownloadExcel={handleDownloadExcel}
          />
        )}
      </div>
    </BaseLayout>
  )
}
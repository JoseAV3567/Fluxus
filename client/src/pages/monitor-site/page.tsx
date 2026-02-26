import { BaseLayout } from "@/components/layouts/base-layout"
import { ChartAreaInteractive } from "./components/chart-area-interactive"
import { DataTable } from "./components/data-table"
import { SectionCards } from "./components/section-cards"
import { monitoringApi } from '@/services/monitoring.services';

export default function Page() {
  // 1. Obtenemos los datos de la API
  const { data, refetch, isLoading } = monitoringApi.getHumidityTemperature.useQuery();

  // 2. Extraemos el arreglo de datos (manejando paginación de DRF)
  const tableData = Array.isArray(data) ? data : (data?.results || []);

  // --- NUEVA CORRECCIÓN: Alimentar componentes con datos dinámicos ---

  // A. Transformar datos para SectionCards (Tarjetas críticas)
  const dynamicCriticalData = tableData.map(item => ({
    id: item.id,
    // Leemos la llave en español de tu API, o caemos a 0 si no existe
    temperatura: Number(item["Temperatura (°C)"] || 0),
    humedad: Number(item["Humedad Relativa (%)"] || 0),
    // Unimos fecha y hora para simular el timestamp que requiere la tarjeta
    fecha: item["Fecha"] ? `${item["Fecha"]}T${item["Hora"] || '00:00:00'}` : new Date().toISOString()
  }));

  // B. Transformar datos para ChartAreaInteractive (Gráfica)
  // Mapeamos Temperatura -> desktop y Humedad -> mobile para mantener compatibilidad con tu gráfica actual
  const dynamicChartData = tableData.map(item => ({
    date: item["Fecha"] || new Date().toISOString().split('T')[0],
    desktop: Number(item["Temperatura (°C)"] || 0),
    mobile: Number(item["Humedad Relativa (%)"] || 0),
  })).reverse(); // Usamos reverse() suponiendo que el API manda los más recientes primero, para que la gráfica fluya de izquierda a derecha.

  return (
    <BaseLayout title="Monitor de temperatura y humedad del site" description="Estadística en tiempo real de la temperatura y humedad del site, con alertas para valores críticos, tendencias y reportes automatizados.">
      <div className="px-4 lg:px-6 space-y-6">

        {/* --- CONTENEDOR PARA TEMPERATURA Y HUMEDAD DINÁMICO --- */}
        {isLoading ? (
          <div className="flex h-32 items-center justify-center text-muted-foreground border rounded-lg bg-muted/20">
            Cargando métricas...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SectionCards
              type="temperature"
              data={dynamicCriticalData} // <-- Usando API
              limits={{ min: 10, max: 35 }} // Ajusté el max a 26 basándome en tu comentario original del código
            />

            <SectionCards
              type="humidity"
              data={dynamicCriticalData} // <-- Usando API
              limits={{ min: 20, max: 60 }}
            />
          </div>
        )}

        {/* --- GRÁFICA DINÁMICA --- */}
        {isLoading ? (
          <div className="flex h-64 items-center justify-center text-muted-foreground border rounded-lg bg-muted/20">
            Cargando gráfica...
          </div>
        ) : (
          <ChartAreaInteractive
            data={dynamicChartData} // <-- Usando API
            title="Histórico de Temperatura y Humedad" // Actualicé el título para que tenga sentido con los datos
          />
        )}
      </div>

      <div className="@container/main">
        {/* --- TABLA DINÁMICA --- */}
        {isLoading ? (
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            Cargando datos de la tabla...
          </div>
        ) : (
          <DataTable
            data={tableData} // <-- Usando API
            enableActions={false}
            enableSelection={false}
            enableAddSection={false}
            storageKey="local-data"
          />
        )}
      </div>
    </BaseLayout>
  )
}
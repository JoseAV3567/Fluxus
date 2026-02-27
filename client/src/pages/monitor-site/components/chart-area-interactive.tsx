"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { Loader2 } from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// ¡AQUÍ ESTÁ EL CAMBIO PRINCIPAL!
// Cambiamos los 'labels' para que muestren Temperatura y Humedad en lugar de Desktop/Mobile
const chartConfig = {
  desktop: {
    label: "Temperatura (°C)",
    color: "var(--primary)",
  },
  mobile: {
    label: "Humedad (%)",
    color: "var(--primary)", 
  },
} satisfies ChartConfig

interface ChartAreaInteractiveProps {
  data: {
    date: string
    desktop: number
    mobile: number
  }[]
  isLoading?: boolean
  title?: string
}

// Tipos de filtro
type FilterType = "quincena" | "mes" | "trimestre"

export function ChartAreaInteractive({ data, isLoading = false, title = "Estadísticas" }: ChartAreaInteractiveProps) {
  // 1. Estados para los filtros
  const [filterType, setFilterType] = React.useState<FilterType>("mes")
  const [selectedYear, setSelectedYear] = React.useState<string>("")
  const [selectedMonth, setSelectedMonth] = React.useState<string>(new Date().getMonth().toString()) // 0-11
  const [selectedQuarter, setSelectedQuarter] = React.useState<string>("1") // 1-4
  const [selectedQuincena, setSelectedQuincena] = React.useState<string>("1") // 1 (1-15) o 2 (16-fin)

  // 2. Extraer años únicos de la data para el selector de Año
  const availableYears = React.useMemo(() => {
    if (!data || data.length === 0) return [new Date().getFullYear().toString()]
    const years = new Set(data.map((item) => new Date(item.date).getFullYear().toString()))
    return Array.from(years).sort()
  }, [data])

  // Inicializar el año seleccionado si no hay uno
  React.useEffect(() => {
    if (!selectedYear && availableYears.length > 0) {
      // Por defecto seleccionamos el último año disponible (el más reciente)
      setSelectedYear(availableYears[availableYears.length - 1])
    }
  }, [availableYears, selectedYear])

  // 2. CORRECCIÓN PRINCIPAL: Inicializar valores basados en la Data
  React.useEffect(() => {
    // Solo ejecutamos si hay data y aún no hemos configurado el año (o si la data cambia drásticamente)
    if (data && data.length > 0) {
      const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())

      const firstItem = sortedData[0]
      // Agregamos T00:00:00 para evitar desfases de zona horaria
      const firstDate = new Date(firstItem.date + "T00:00:00")

      // Actualizamos los estados con la fecha del primer registro
      setSelectedYear(firstDate.getFullYear().toString())
      setSelectedMonth(firstDate.getMonth().toString())

    } else if (!data || data.length === 0) {
      // Fallback si no hay datos: Fecha actual
      const now = new Date()
      setSelectedYear(now.getFullYear().toString())
      setSelectedMonth(now.getMonth().toString())
    }
  }, [data])


  // 3. Lógica de Filtrado Principal
  const filteredData = React.useMemo(() => {
    if (!data || data.length === 0 || !selectedYear) return []

    const year = parseInt(selectedYear)
    let startDate: Date
    let endDate: Date

    // Definir rango de fechas según el tipo de filtro
    if (filterType === "mes") {
      const month = parseInt(selectedMonth)
      startDate = new Date(year, month, 1)
      endDate = new Date(year, month + 1, 0) // Último día del mes
    }
    else if (filterType === "trimestre") {
      const quarter = parseInt(selectedQuarter)
      const startMonth = (quarter - 1) * 3
      startDate = new Date(year, startMonth, 1)
      endDate = new Date(year, startMonth + 3, 0)
    }
    else if (filterType === "quincena") {
      const month = parseInt(selectedMonth)
      const isSecondHalf = selectedQuincena === "2"

      if (isSecondHalf) {
        // Del 16 al fin de mes
        startDate = new Date(year, month, 16)
        endDate = new Date(year, month + 1, 0)
      } else {
        // Del 1 al 15
        startDate = new Date(year, month, 1)
        endDate = new Date(year, month, 15)
      }
    } else {
      return data
    }

    // Filtrar el array
    return data.filter((item) => {
      // Ajustamos la hora para evitar problemas de zona horaria al comparar solo fechas
      const itemDate = new Date(item.date + "T00:00:00")
      return itemDate >= startDate && itemDate <= endDate
    })
  }, [data, filterType, selectedYear, selectedMonth, selectedQuarter, selectedQuincena])


  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>
              Mostrando datos por {filterType}
            </CardDescription>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Aquí irían tus controles comentados */}
          </div>
        </div>
      </CardHeader>

      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          {isLoading ? (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : filteredData.length > 0 ? (
            <AreaChart data={filteredData}>
              <defs>
                <linearGradient id="fillDesktop" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-desktop)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-desktop)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
                <linearGradient id="fillMobile" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="var(--color-mobile)"
                    stopOpacity={0.8}
                  />
                  <stop
                    offset="95%"
                    stopColor="var(--color-mobile)"
                    stopOpacity={0.1}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={(value) => {
                  const date = new Date(value)
                  return date.toLocaleDateString("es-ES", {
                    month: "short",
                    day: "numeric",
                  })
                }}
              />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      return new Date(value).toLocaleDateString("es-ES", {
                        month: "long",
                        day: "numeric",
                        year: "numeric"
                      })
                    }}
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="mobile"
                type="natural"
                fill="url(#fillMobile)"
                stroke="var(--color-mobile)"
                stackId="a"
              />
              <Area
                dataKey="desktop"
                type="natural"
                fill="url(#fillDesktop)"
                stroke="var(--color-desktop)"
                stackId="a"
              />
            </AreaChart>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              No hay datos para el periodo seleccionado
            </div>
          )}
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
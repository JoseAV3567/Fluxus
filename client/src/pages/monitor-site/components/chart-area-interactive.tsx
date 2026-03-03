"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"
import { Loader2, Layers } from "lucide-react"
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
import { Button } from "@/components/ui/button"

const chartConfig = {
  temperatura: {
    label: "Temperatura (°C)",
    color: "var(--color-chart-1)",
  },
  humedad: {
    label: "Humedad (%)",
    color: "var(--color-chart-2)",
  },
} satisfies ChartConfig

interface ApiDataRow {
  id: number
  "Temperatura (°C)": number
  "Humedad Relativa (%)": number
  Fecha: string
  Hora: string
  "Ubicación (Sitio)": string
  "Instrumentos / Sensores": string
}

interface ChartAreaInteractiveProps {
  paginatedData?: ApiDataRow[]
  allData?: ApiDataRow[]
  isLoading?: boolean
  title?: string
}

export function ChartAreaInteractive({
  paginatedData = [],
  allData = [],
  isLoading = false,
  title = "Estadísticas"
}: ChartAreaInteractiveProps) {

  // Estado para alternar entre los datos paginados (10) o todos los devueltos por la API
  const [showAll, setShowAll] = React.useState(false)

  // Seleccionamos qué datos renderizar según el botón
  const activeData = showAll ? allData : paginatedData

  // Formateamos y ordenamos cronológicamente (de izquierda a derecha)
  const chartData = React.useMemo(() => {
    if (!activeData || activeData.length === 0) return []

    const sorted = [...activeData].sort((a, b) => {
      return new Date(`${a.Fecha}T${a.Hora}`).getTime() - new Date(`${b.Fecha}T${b.Hora}`).getTime()
    })

    return sorted.map(item => ({
      date: `${item.Fecha}T${item.Hora}`,
      temperatura: item["Temperatura (°C)"],
      humedad: item["Humedad Relativa (%)"]
    }))
  }, [activeData])

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle>{title}</CardTitle>
            <CardDescription>
              {showAll
                ? "Mostrando todos los registros del periodo filtrado"
                : "Mostrando únicamente los registros de la página actual"}
            </CardDescription>
          </div>

          <Button
            variant={showAll ? "default" : "outline"}
            size="sm"
            onClick={() => setShowAll(!showAll)}
            className="w-full sm:w-fit cursor-pointer shrink-0"
            disabled={isLoading || (paginatedData.length === 0 && allData.length === 0)}
          >
            <Layers className="mr-2 size-4" />
            {showAll ? "Ver solo esta página" : "Cargar todos los datos"}
          </Button>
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
          ) : chartData.length > 0 ? (
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="fillTemperatura" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-temperatura)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-temperatura)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillHumedad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-humedad)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-humedad)" stopOpacity={0.1} />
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
                  return date.toLocaleDateString("es-MX", { month: "short", day: "numeric" })
                }}
              />

              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => {
                      return new Intl.DateTimeFormat("es-MX", {
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                      }).format(new Date(value));
                    }}
                    indicator="dot"
                  />
                }
              />

              <Area dataKey="humedad" type="natural" fill="url(#fillHumedad)" stroke="var(--color-humedad)" stackId="a" />
              <Area dataKey="temperatura" type="natural" fill="url(#fillTemperatura)" stroke="var(--color-temperatura)" stackId="a" />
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
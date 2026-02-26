import { useMemo } from "react"
import { 
  TrendingDown, 
  TrendingUp, 
  Thermometer, 
  Droplets, 
  Calendar,
  AlertTriangle,
  ArrowUpFromLine,
  Activity
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

// Definición de datos
export interface SensorData {
  id?: string | number
  temperatura: number
  humedad: number
  fecha: string 
}

const cardConfig = {
  temperature: {
    label: "Temperatura",
    icon: Thermometer,
    unit: "°C",
    activeColor: "text-orange-500", 
    dataKey: "temperatura" as keyof SensorData 
  },
  humidity: {
    label: "Humedad",
    icon: Droplets,
    unit: "%",
    activeColor: "text-blue-500",
    dataKey: "humedad" as keyof SensorData
  },
}

interface SectionCardsProps {
  type: "temperature" | "humidity"
  data: SensorData[] 
  limits: { min: number; max: number }
}

export function SectionCards({ 
  type, 
  data, 
  limits 
}: SectionCardsProps) {
  
  const config = cardConfig[type]
  const MainIcon = config.icon

  // --- LÓGICA ESTADÍSTICA ---
  const stats = useMemo(() => {
    // 1. Validar si hay datos
    if (!data || data.length === 0) {
      return {
        current: 0,
        trend: 0,
        trendType: "up" as const,
        max: 0,
        maxDate: "-",
        avg: 0,
        date: "-",
        avgDate: "-"
      }
    }

    // 2. Ordenar datos por fecha (Reciente -> Antiguo)
    const sortedData = [...data].sort((a, b) => 
      new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
    )

    const latestRecord = sortedData[0]
    const currentValue = Number(latestRecord[config.dataKey])

    // 3. Calcular Tendencia (vs registro anterior inmediato)
    const previousRecord = sortedData[1]
    let trendPercent = 0
    let trendDirection: "up" | "down" = "up"

    if (previousRecord) {
      const prevValue = Number(previousRecord[config.dataKey])
      if (prevValue !== 0) {
        trendPercent = ((currentValue - prevValue) / prevValue) * 100
      }
      trendDirection = currentValue >= prevValue ? "up" : "down"
    }

    // 4. Calcular Máximo Histórico (de toda la data disponible)
    const maxRecord = sortedData.reduce((prev, current) => 
      (Number(prev[config.dataKey]) > Number(current[config.dataKey])) ? prev : current
    )
    
    // --- NUEVA LÓGICA: PROMEDIO ÚLTIMOS 15 DÍAS ---
    const now = new Date();
    const fifteenDaysAgo = new Date();
    fifteenDaysAgo.setDate(now.getDate() - 15); // Restamos 15 días a hoy

    // Filtramos solo los registros dentro del rango
    const recentData = sortedData.filter(item => {
        const itemDate = new Date(item.fecha);
        return itemDate >= fifteenDaysAgo && itemDate <= now;
    });

    let avgValue = 0;
    let avgLabel = "Sin datos (15d)";

    if (recentData.length > 0) {
        const total = recentData.reduce((sum, item) => sum + Number(item[config.dataKey]), 0);
        avgValue = total / recentData.length;
        
        // Generar etiqueta de fecha del rango (Ej: 01 Feb - 15 Feb)
        // Como 'recentData' viene de 'sortedData', el índice 0 es el más reciente y el último es el más antiguo del rango.
        const dStart = new Date(recentData[recentData.length - 1].fecha);
        const dEnd = new Date(recentData[0].fecha);
        const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
        avgLabel = `${new Intl.DateTimeFormat('es-MX', options).format(dStart)} - ${new Intl.DateTimeFormat('es-MX', options).format(dEnd)}`;
    }
    // ------------------------------------------------

    // Formateadores auxiliares
    const formatDate = (dateStr: string) => {
      const d = new Date(dateStr)
      return new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' }).format(d)
    }

    return {
      current: currentValue,
      trend: Math.abs(Math.round(trendPercent)),
      trendType: trendDirection,
      max: Number(maxRecord[config.dataKey]),
      maxDate: formatDate(maxRecord.fecha),
      avg: Number(avgValue.toFixed(1)), 
      date: formatDate(latestRecord.fecha),
      avgDate: avgLabel // Ahora mostramos el rango real calculado
    }

  }, [data, type, config.dataKey]) 

  // --- RENDERIZADO (Igual que antes) ---
  const TrendIcon = stats.trendType === "up" ? TrendingUp : TrendingDown
  const isAlert = stats.current > limits.max || stats.current < limits.min
  const stateColor = isAlert ? "text-red-600" : config.activeColor
  const borderColor = isAlert ? "border-red-500 shadow-red-100" : "hover:border-primary/50"

  return (
    <Card className={`@container/card border-l-4 transition-all ${borderColor} ${isAlert ? 'border-l-red-500 bg-red-50/10' : ''}`}>
      <CardHeader>
        <CardDescription className="flex items-center gap-2">
           <MainIcon className={`size-4 ${stateColor}`} />
           {config.label}
        </CardDescription>
        
        <CardTitle className={`text-4xl font-semibold tabular-nums @[250px]/card:text-5xl ${isAlert ? 'text-red-700' : ''}`}>
          {stats.current}
          <span className="text-xl text-muted-foreground font-medium ml-1">
            {config.unit}
          </span>
        </CardTitle>

        <CardAction>
          {isAlert ? (
            <Badge variant="destructive" className="gap-1 animate-pulse">
              <AlertTriangle className="size-3" />
              Alerta
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1">
              <TrendIcon className={`size-3 ${stats.trendType === 'up' ? 'text-green-600' : 'text-red-600'}`} />
              {stats.trend}%
            </Badge>
          )}
        </CardAction>
      </CardHeader>

      <CardFooter className="flex-col items-start gap-4 text-sm border-t pt-4">
        <div className="grid grid-cols-2 w-full gap-4">
            
            {/* Pico Más Alto (Histórico absoluto) */}
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 font-medium text-muted-foreground text-xs uppercase">
                    <ArrowUpFromLine className="size-3.5" />
                    Max
                </div>
                <div className="font-semibold tabular-nums">
                    {stats.max}{config.unit}
                </div>
                <div className="text-[10px] text-muted-foreground leading-tight">
                    {stats.maxDate}
                </div>
            </div>

            {/* Promedio (Últimos 15 días) */}
            <div className="flex flex-col gap-1 border-l pl-4">
                <div className="flex items-center gap-1.5 font-medium text-muted-foreground text-xs uppercase">
                    <Activity className="size-3.5" />
                    Prom (15d) 
                </div>
                <div className="font-semibold tabular-nums">
                    {stats.avg}{config.unit}
                </div>
                <div className="text-[10px] text-muted-foreground leading-tight capitalize">
                    {stats.avgDate}
                </div>
            </div>
        </div>

        <div className="w-full flex items-center justify-between text-xs text-muted-foreground bg-muted/30 p-2 rounded-md mt-1">
             <div className="flex gap-2 font-medium">
                Limites: {limits.min} - {limits.max}
             </div>
             <div className="flex items-center gap-1">
                <Calendar className="size-3" />
                {stats.date}
             </div>
        </div>
      </CardFooter>
    </Card>
  )
}
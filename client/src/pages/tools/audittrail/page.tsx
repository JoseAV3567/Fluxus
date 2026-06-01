"use client"

import { useMemo, useState } from "react"
import { BaseLayout } from "@/components/layouts/base-layout"
import { useGetAuditTrailQuery } from "@/services/base.services"
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Download,
  FileClock,
  Search,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

import { DataTable } from "../../../components/data-table"
import { columns } from "./components/columns"
import { DataTableFilters } from "./components/filters"
import { DataTablePagination } from "../../../components/pagination"

export default function AuditPage() {
  const [filters, setFilters] = useState({
    page: 1,
    page_size: 10,
    search: "",
  })

  const [dateRange, setDateRange] = useState({
    from: "",
    to: "",
  })

  const { data: auditTrailData, isLoading } = useGetAuditTrailQuery(filters, {
    refetchOnMountOrArgChange: true,
  })

  const auditData = auditTrailData?.data || []

  const stats = useMemo(() => {
    const total = auditTrailData?.pagination?.total || auditData.length || 0

    return {
      total,
      today: 42,
      users: 18,
      critical: 7,
      successRate: 96.4,
      riskRate: 3.6,
      avgDaily: 43,
      growth: 12.8,
    }
  }, [auditTrailData, auditData])

  const weeklyActivity = [
    { day: "Lun", eventos: 32, criticos: 2 },
    { day: "Mar", eventos: 48, criticos: 3 },
    { day: "Mié", eventos: 41, criticos: 1 },
    { day: "Jue", eventos: 67, criticos: 5 },
    { day: "Vie", eventos: 53, criticos: 4 },
    { day: "Sáb", eventos: 28, criticos: 1 },
    { day: "Dom", eventos: 36, criticos: 2 },
  ]

  const eventTypes = [
    { type: "Login", cantidad: 45 },
    { type: "Crear", cantidad: 32 },
    { type: "Editar", cantidad: 54 },
    { type: "Eliminar", cantidad: 12 },
    { type: "Exportar", cantidad: 21 },
  ]

  const riskDistribution = [
    { name: "Bajo", value: 68 },
    { name: "Medio", value: 24 },
    { name: "Alto", value: 8 },
  ]

  const topUsers = [
    { user: "Admin", acciones: 72 },
    { user: "Operador", acciones: 54 },
    { user: "Supervisor", acciones: 38 },
    { user: "Invitado", acciones: 16 },
  ]

  const chartColors = ["#000000", "#404040", "#737373"]

  const handleDownload = () => {
    const query = new URLSearchParams()

    if (dateRange.from) query.append("from", dateRange.from)
    if (dateRange.to) query.append("to", dateRange.to)
    if (filters.search) query.append("search", filters.search)

    console.log("Descargar audit trail:", query.toString())

    // Conecta aquí tu endpoint real:
    // window.open(`/api/audit-trail/export?${query.toString()}`, "_blank")
  }

  return (
    <BaseLayout
      title="Registro de Auditoría"
      description="Historial detallado de acciones, cambios y eventos realizados en el sistema."
    >
      <div className="md:hidden">
        <div className="flex min-h-[28rem] items-center justify-center rounded-3xl border border-black/10 bg-white p-6 text-black">
          <div className="max-w-sm text-center">
            <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl border border-black bg-black text-white">
              <ShieldCheck className="size-7" />
            </div>
            <h3 className="mb-2 text-xl font-bold">Panel de Auditoría</h3>
            <p className="text-sm text-neutral-500">
              Accede desde una pantalla más grande para visualizar estadísticas,
              gráficas y el historial completo.
            </p>
          </div>
        </div>
      </div>

      <div className="hidden h-full flex-1 flex-col space-y-6 px-4 md:flex md:px-6">
        <section className="rounded-[2rem] border border-black bg-white p-6 text-black shadow-sm">
          <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-black px-3 py-1 text-xs font-medium">
                <Activity className="size-3.5" />
                Análisis estadístico del sistema
              </div>

              <h2 className="text-3xl font-black tracking-tight">
                Dashboard de Auditoría
              </h2>

              <p className="mt-2 max-w-2xl text-sm text-neutral-500">
                Métricas, tendencias, distribución de riesgos y eventos
                registrados dentro del sistema.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <StatCard
                title="Total eventos"
                value={stats.total}
                helper="Registros acumulados"
                icon={FileClock}
              />
              <StatCard
                title="Eventos hoy"
                value={stats.today}
                helper="+12.8% vs ayer"
                icon={TrendingUp}
              />
              <StatCard
                title="Usuarios activos"
                value={stats.users}
                helper="Con actividad reciente"
                icon={Users}
              />
              <StatCard
                title="Eventos críticos"
                value={stats.critical}
                helper="Requieren revisión"
                icon={AlertTriangle}
              />
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-4">
          <MetricCard
            title="Tasa de éxito"
            value={`${stats.successRate}%`}
            icon={ShieldCheck}
            helper="Eventos sin alerta"
          />
          <MetricCard
            title="Riesgo detectado"
            value={`${stats.riskRate}%`}
            icon={AlertTriangle}
            helper="Eventos sensibles"
          />
          <MetricCard
            title="Promedio diario"
            value={stats.avgDaily}
            icon={BarChart3}
            helper="Eventos por día"
          />
          <MetricCard
            title="Variación semanal"
            value={`+${stats.growth}%`}
            icon={TrendingUp}
            helper="Comparado con semana anterior"
          />
        </section>

        <section className="grid gap-4 xl:grid-cols-5">
          <ChartCard
            title="Tendencia semanal"
            description="Eventos totales y críticos por día"
            className="xl:col-span-3"
          >
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="eventos"
                  stroke="#000"
                  fill="#000"
                  fillOpacity={0.08}
                  strokeWidth={3}
                />
                <Area
                  type="monotone"
                  dataKey="criticos"
                  stroke="#555"
                  fill="#555"
                  fillOpacity={0.1}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Distribución de riesgo"
            description="Clasificación porcentual de eventos"
            className="xl:col-span-2"
          >
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={105}
                  paddingAngle={4}
                >
                  {riskDistribution.map((_, index) => (
                    <Cell key={index} fill={chartColors[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        <section className="grid gap-4 xl:grid-cols-2">
          <ChartCard title="Eventos por tipo" description="Cantidad por acción">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={eventTypes}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="cantidad" fill="#000" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Usuarios con más actividad" description="Top acciones">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={topUsers} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="user" type="category" width={90} />
                <Tooltip />
                <Bar dataKey="acciones" fill="#000" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </section>

        <section className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
            <div>
              <h3 className="text-lg font-bold text-black">
                Descargar audit trail
              </h3>
              <p className="text-sm text-neutral-500">
                Exporta el historial filtrado por rango de fechas.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <DateInput
                value={dateRange.from}
                onChange={(value) =>
                  setDateRange((prev) => ({ ...prev, from: value }))
                }
              />

              <DateInput
                value={dateRange.to}
                onChange={(value) =>
                  setDateRange((prev) => ({ ...prev, to: value }))
                }
              />

              <button
                onClick={handleDownload}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800"
              >
                <Download className="size-4" />
                Descargar
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div>
              <h3 className="text-lg font-bold text-black">
                Historial de acciones
              </h3>
              <p className="text-sm text-neutral-500">
                Consulta, filtra y revisa los eventos registrados.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2">
              <Search className="size-4 text-neutral-500" />
              <input
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    page: 1,
                    search: e.target.value,
                  }))
                }
                placeholder="Buscar evento..."
                className="w-64 bg-transparent text-sm text-black outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>

          <DataTable
            data={auditData}
            columns={columns}
            isLoading={isLoading}
            renderFilters={(table) => (
              <DataTableFilters
                table={table}
                setFilter={setFilters}
                currentSearch={filters.search}
              />
            )}
          />

          <div className="mt-4">
            <DataTablePagination
              pagination={auditTrailData?.pagination}
              setFilter={setFilters}
              page_size={filters.page_size}
            />
          </div>
        </section>
      </div>
    </BaseLayout>
  )
}

function StatCard({
  title,
  value,
  helper,
  icon: Icon,
}: {
  title: string
  value: string | number
  helper: string
  icon: React.ElementType
}) {
  return (
    <div className="rounded-3xl border border-black bg-black p-4 text-white">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-xs text-neutral-300">{title}</span>
        <Icon className="size-4 text-white" />
      </div>

      <div className="text-2xl font-black">{value}</div>
      <div className="mt-1 text-xs text-neutral-400">{helper}</div>
    </div>
  )
}

function MetricCard({
  title,
  value,
  helper,
  icon: Icon,
}: {
  title: string
  value: string | number
  helper: string
  icon: React.ElementType
}) {
  return (
    <div className="rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <div className="rounded-2xl border border-black bg-black p-2 text-white">
          <Icon className="size-5" />
        </div>
        <TrendingDown className="size-4 text-neutral-400" />
      </div>

      <p className="text-sm font-medium text-neutral-500">{title}</p>
      <h3 className="mt-1 text-3xl font-black text-black">{value}</h3>
      <p className="mt-2 text-xs text-neutral-500">{helper}</p>
    </div>
  )
}

function ChartCard({
  title,
  description,
  children,
  className = "",
}: {
  title: string
  description: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      className={`rounded-[2rem] border border-black/10 bg-white p-5 shadow-sm ${className}`}
    >
      <div className="mb-5">
        <h3 className="text-lg font-bold text-black">{title}</h3>
        <p className="text-sm text-neutral-500">{description}</p>
      </div>

      <div className="text-black">{children}</div>
    </div>
  )
}

function DateInput({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="flex items-center gap-2 rounded-2xl border border-black/10 bg-white px-3 py-2">
      <CalendarDays className="size-4 text-neutral-500" />
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-transparent text-sm text-black outline-none"
      />
    </div>
  )
}